"""Fatura Takibi: utility bills split into days for the Energy dashboard."""
import asyncio
import hashlib
import json
import logging
from pathlib import Path

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.models import StatisticMeanType
from homeassistant.components.recorder.statistics import async_add_external_statistics
from homeassistant.const import EVENT_CORE_CONFIG_UPDATE
from homeassistant.core import callback
from homeassistant.exceptions import ConfigEntryError, HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import panel
from .bills import SERIES, BillError, check, daily_series, load_bills, make_bill, plan_import
from .const import DOMAIN, PLATFORMS, SIGNAL_UPDATED, STORAGE_KEY, STORAGE_VERSION

_LOGGER = logging.getLogger(__name__)
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


class Manager:
    """The stored bills are the only truth; statistics are rebuilt from them."""

    def __init__(self, hass):
        self.hass = hass
        self.bills = []
        self.stored = False
        self.written = {}  # series key -> what was last handed to Recorder
        self.lock = asyncio.Lock()
        self.store = Store(hass, STORAGE_VERSION, STORAGE_KEY, private=True, atomic_writes=True)

    def today(self):
        return dt_util.now().date()

    async def load(self):
        stored = await self.store.async_load()
        if stored is None:
            # Home Assistant moves a file it cannot parse aside and reports "no
            # file". Starting empty would erase the history at the next save.
            folder = Path(self.hass.config.path(".storage"))
            if await self.hass.async_add_executor_job(lambda: list(folder.glob(f"{STORAGE_KEY}.corrupt*"))):
                raise HomeAssistantError("The bill file is damaged")
            return
        self.bills = load_bills(stored)
        self.stored = True

    async def _commit(self, bills):
        data = {"bills": bills}
        await self.store.async_save(data)
        # HA's Store can log a failed write instead of raising: read it back.
        if await self.store.async_load() != data:
            raise HomeAssistantError("The bill file could not be verified")
        self.bills, self.stored = bills, True
        async_dispatcher_send(self.hass, SIGNAL_UPDATED)
        try:
            await self.publish()
        except Exception as err:  # the bill is saved; say so instead of "unknown error"
            _LOGGER.exception("Bills were saved but the statistics could not be written")
            raise BillError("statistics") from err

    async def publish(self):
        """Replace the statistics that changed. Recorder runs these in order.

        Recorder writes row by row, so years of untouched days are left alone.
        The first call after a start rewrites every series, which repairs them.
        """
        tz = await dt_util.async_get_time_zone(self.hass.config.time_zone)
        currency = self.hass.config.currency
        language = "tr" if self.hass.config.language.startswith("tr") else "en"
        # Work everything out before clearing, so a failure leaves the old figures.
        series = await self.hass.async_add_executor_job(
            lambda: {key: daily_series(self.bills, key, tz) for key in SERIES})
        changed = {key: (points, SERIES[key][2] or currency, SERIES[key][4][language])
                   for key, points in series.items()}
        changed = {key: value for key, value in changed.items() if self.written.get(key) != value}
        if not changed:
            return
        get_instance(self.hass).async_clear_statistics([f"{DOMAIN}:{key}" for key in changed])
        for key, (points, unit, name) in changed.items():
            unit_class = SERIES[key][3]
            if not points:
                self.written[key] = points, unit, name
                continue
            async_add_external_statistics(self.hass, {
                "mean_type": StatisticMeanType.NONE, "has_sum": True, "name": name,
                "source": DOMAIN, "statistic_id": f"{DOMAIN}:{key}",
                "unit_class": unit_class, "unit_of_measurement": unit,
            }, [dict(point) for point in points])  # Recorder keeps and may edit its list
            self.written[key] = points, unit, name
            await asyncio.sleep(0)  # years of days: let Home Assistant breathe

    async def save(self, data):
        """Add a bill, or correct the one with the same id."""
        async with self.lock:
            old = next((bill for bill in self.bills if bill["id"] == data.get("id")), None)
            if data.get("id") and old is None:
                raise BillError("missing")
            # Older clients may omit the new optional field during an edit.
            # An explicitly blank field clears the label; omission preserves it.
            if old is not None and "subscription" not in data:
                data = data | {"subscription": old.get("subscription", "")}
            bill = make_bill(data, self.today())
            others = [existing for existing in self.bills if existing["id"] != bill["id"]]
            await self._commit(check([*others, bill]))

    async def delete(self, bill_id):
        async with self.lock:
            others = [old for old in self.bills if old["id"] != bill_id]
            if len(others) == len(self.bills):
                raise BillError("missing")
            await self._commit(others)

    async def import_bills(self, incoming, *, apply, legacy_mode="protect", preview_token=None):
        """Plan and commit under the same lock; assignment requires the current preview."""
        async with self.lock:
            bills, added, updated, rows = plan_import(self.bills, incoming, legacy_mode=legacy_mode)
            result = {"added": added, "updated": updated, "total": len(incoming), "rows": rows[:200]}
            if legacy_mode == "assign":
                # Generated incoming IDs change each time CSV is parsed; use the
                # normalized rows without these IDs, plus the exact current ledger.
                payload = [self.bills, [bill | {"id": None} for bill in incoming], legacy_mode]
                token = hashlib.sha256(json.dumps(payload, sort_keys=True, ensure_ascii=True).encode()).hexdigest()
                if apply and preview_token != token:
                    raise BillError("import_stale")
                if not apply:
                    result["preview_token"] = token
            if apply and (added or updated):
                await self._commit(bills)
            return result


async def async_setup(hass, _config):
    await panel.async_setup(hass)
    return True


async def async_setup_entry(hass, entry):
    manager = Manager(hass)
    try:
        await manager.load()
    except (BillError, HomeAssistantError, NotImplementedError) as err:
        # Never continue with an empty list: the next save would overwrite the bills.
        ir.async_create_issue(hass, DOMAIN, "damaged_file", is_fixable=False,
                              severity=ir.IssueSeverity.ERROR, translation_key="damaged_file")
        raise ConfigEntryError(translation_domain=DOMAIN, translation_key="damaged_file") from err
    ir.async_delete_issue(hass, DOMAIN, "damaged_file")
    entry.runtime_data = manager

    async def republish(_event=None):
        # Also repairs statistics after a crash, a last bill's deletion included.
        # Without a bill file there is nothing to go by, so nothing is cleared.
        async with manager.lock:
            if manager.stored:
                await manager.publish()
        async_dispatcher_send(hass, SIGNAL_UPDATED)  # the currency may have changed

    entry.async_on_unload(async_at_started(hass, republish))

    @callback
    def config_updated(event):
        if {"time_zone", "currency", "language"} & set(event.data):
            entry.async_create_background_task(hass, republish(), f"{DOMAIN} republish")

    entry.async_on_unload(hass.bus.async_listen(EVENT_CORE_CONFIG_UPDATE, config_updated))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await panel.async_show(hass)
    return True


async def async_unload_entry(hass, entry):
    # Let a write in progress finish before a reload reads the file again.
    async with entry.runtime_data.lock:
        if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
            return False
        panel.async_hide(hass)
    return True


async def async_remove_entry(hass, _entry):
    ir.async_delete_issue(hass, DOMAIN, "damaged_file")
