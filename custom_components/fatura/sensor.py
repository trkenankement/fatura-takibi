"""The newest bill of each kind as sensors, for dashboards and automations."""
from datetime import date

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .bills import KINDS, describe
from .const import DOMAIN, NAME, SIGNAL_UPDATED

MEASURES = ("cost", "daily", "last_reading")


async def async_setup_entry(_hass, entry, async_add_entities):
    async_add_entities(BillSensor(entry, kind, measure) for kind in KINDS for measure in MEASURES)


class BillSensor(SensorEntity):
    """One figure of the newest bill of a kind; unknown without a bill."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry, kind, measure):
        self._manager, self._kind, self._measure = entry.runtime_data, kind, measure
        self._attr_translation_key = f"{kind}_{measure}"
        self._attr_unique_id = f"{entry.entry_id}_{kind}_{measure}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)}, name=NAME, entry_type=DeviceEntryType.SERVICE)
        if measure == "cost":
            self._attr_device_class = SensorDeviceClass.MONETARY
        elif measure == "last_reading":
            self._attr_device_class = SensorDeviceClass.DATE
        if measure != "last_reading":
            self._attr_suggested_display_precision = 2

    async def async_added_to_hass(self):
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL_UPDATED, self._refresh))

    @callback
    def _refresh(self):
        self.async_write_ha_state()

    @property
    def _latest(self):
        own = [bill for bill in self._manager.bills if bill["kind"] == self._kind]
        return max(own, key=lambda bill: bill["last_reading"], default=None)

    @property
    def native_value(self):
        if (bill := self._latest) is None:
            return None
        if self._measure == "last_reading":
            return date.fromisoformat(bill["last_reading"])
        if self._measure == "cost":
            return float(bill["cost"])
        return describe(bill)["daily_amount"]

    @property
    def native_unit_of_measurement(self):
        if self._measure == "cost":
            return self.hass.config.currency
        if self._measure == "daily":
            bill = self._latest
            return describe(bill)["unit"] if bill else KINDS[self._kind]
        return None
