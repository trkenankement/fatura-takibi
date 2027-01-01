"""Security, privacy and recovery scenarios of the bill book. All bills are made up."""
import asyncio
from datetime import timedelta
import json
from pathlib import Path
import stat
from tempfile import TemporaryDirectory
from types import MethodType

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import list_statistic_ids, statistics_during_period
from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)

import custom_components.fatura as fatura
from custom_components.fatura import panel
from custom_components.fatura.bills import CSV_COLUMNS

# Capture the real writer before HA's test harness replaces it with memory storage.
_REAL_STORE_WRITE = Store._async_write_data


def bill(**changes):
    last = dt_util.now().date() - timedelta(days=40)
    return {"kind": "water", "first_reading": (last - timedelta(days=10)).isoformat(),
            "last_reading": last.isoformat(), "consumption": "5", "cost": "80"} | changes


async def setup(hass):
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def client_for(hass, hass_ws_client, token=None):
    client = await hass_ws_client(hass, token) if token else await hass_ws_client(hass)

    async def call(**message):
        await client.send_json_auto_id(message)
        return await client.receive_json()

    return call


async def costs(hass):
    await async_wait_recording_done(hass)
    rows = await get_instance(hass).async_add_executor_job(
        statistics_during_period, hass, dt_util.utcnow() - timedelta(days=4000), None,
        {"fatura:water_cost"}, "day", None, {"change"})
    return [round(r["change"], 6) for r in rows.get("fatura:water_cost", []) if r["change"]]


@pytest.mark.expected_log('Unauthorized')
async def test_only_an_administrator_can_read_or_change_bills(
        hass, hass_ws_client, hass_read_only_access_token):
    await setup(hass)
    call = await client_for(hass, hass_ws_client, hass_read_only_access_token)
    for message in ({"type": "fatura/list"}, {"type": "fatura/save", "bill": bill()},
                    {"type": "fatura/delete", "bill_id": "x"},
                    {"type": "fatura/import", "csv": "x", "apply": True}):
        answer = await call(**message)
        assert answer["error"]["code"] == "unauthorized", (message, answer)
    assert hass.data["frontend_panels"]["fatura"].require_admin


@pytest.mark.expected_log('potential harmful request')
async def test_static_address_serves_the_panel_and_nothing_else(hass, hass_client_no_auth):
    await setup(hass)
    client = await hass_client_no_auth()
    assert (await client.get(f"{panel.ASSETS_URL}/panel.js")).status == 200
    for path in ("/../__init__.py", "/..%2f__init__.py", "/%2e%2e/bills.py",
                 "/..%5cbills.py", "/../../../.storage/fatura.bills", "/"):
        response = await client.get(panel.ASSETS_URL + path)
        body = await response.text()
        assert response.status in (400, 403, 404), (path, response.status)
        assert "import" not in body, path


@pytest.mark.expected_log('not a valid option')
async def test_hostile_and_malformed_requests_are_refused(hass, hass_ws_client):
    await setup(hass)
    call = await client_for(hass, hass_ws_client)
    for changes in ({"kind": "<img src=x onerror=alert(1)>"}, {"consumption": "1e999"},
                    {"cost": "NaN"}, {"cost": "-5"}, {"first_reading": "x" * 100000},
                    {"id": "../../secrets"}, {"cost": "9" * 40}):
        answer = await call(type="fatura/save", bill=bill(**changes))
        assert not answer["success"], changes
        # Refusals carry a short code, never the text that was sent.
        assert len(json.dumps(answer)) < 400, answer
    extra = await call(type="fatura/save", bill=bill() | {"__proto__": "x"})
    assert extra["error"]["code"] == "invalid_format"
    header = ";".join(CSV_COLUMNS)
    for text in ("", "x" * 300000, header, header + "\nsu;\x00;y;1;m3;1;\n",
                 header + "\nsu;" + "a" * 150000 + ";y;1;m3;1;\n", header + '\nsu;"a'):
        answer = await call(type="fatura/import", csv=text, apply=True)
        assert answer["error"]["code"] in ("csv", "header", "date", "number"), (text[:80], answer)
    assert (await call(type="fatura/list"))["result"]["bills"] == []


@pytest.mark.expected_log("could not be read", "Error setting up entry")
@pytest.mark.parametrize("data", [
    {}, {"bills": ""}, {"bills": {}}, {"bills": "text"}, {"bills": [1]}, {"bills": [None]},
    {"bills": [{"kind": "water"}]},
    {"bills": [{"kind": "water", "first_reading": "2026-01-01", "last_reading": "2026-02-01",
                "consumption": "1", "cost": "1", "id": "a"}] * 2},
])
async def test_damaged_file_stops_setup_and_is_left_alone(hass, hass_storage, data):
    hass_storage["fatura.bills"] = {"version": 1, "minor_version": 1, "key": "fatura.bills",
                                    "data": json.loads(json.dumps(data))}
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(entry.entry_id)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    assert hass_storage["fatura.bills"]["data"] == data


async def test_a_future_dated_stored_bill_still_loads(hass, hass_storage):
    later = (dt_util.now().date() + timedelta(days=20)).isoformat()
    hass_storage["fatura.bills"] = {"version": 1, "minor_version": 1, "key": "fatura.bills", "data": {
        "bills": [bill(id="a", last_reading=later,
                       first_reading=dt_util.now().date().isoformat(), energy=None)]}}
    assert (await setup(hass)).state is ConfigEntryState.LOADED


async def test_values_with_three_decimals_survive_a_restart(hass, hass_ws_client):
    entry = await setup(hass)
    call = await client_for(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill(cost="1,234", consumption="5,125")))["success"]
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED


async def test_reload_remove_and_add_again(hass, hass_ws_client):
    entry = await setup(hass)
    call = await client_for(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill()))["success"]
    for _ in range(3):
        assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert await costs(hass) == [8] * 10
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert "fatura" not in hass.data["frontend_panels"]
    assert (await call(type="fatura/list"))["error"]["code"] == "not_loaded"
    await setup(hass)
    assert len((await call(type="fatura/list"))["result"]["bills"]) == 1


async def test_statistics_are_cleaned_after_an_interrupted_last_delete(hass, hass_ws_client, hass_storage):
    entry = await setup(hass)
    call = await client_for(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill()))["success"]
    assert await costs(hass) == [8] * 10
    # The file says "no bills" but Recorder never ran the clear, as after a crash.
    assert await hass.config_entries.async_unload(entry.entry_id)
    hass_storage["fatura.bills"]["data"] = {"bills": []}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert await costs(hass) == []


@pytest.mark.parametrize("zone", ["Asia/Kolkata", "Asia/Kathmandu", "America/Havana", "Pacific/Chatham"])
async def test_any_time_zone_puts_each_share_on_its_day(hass, hass_ws_client, zone):
    await hass.config.async_set_time_zone(zone)
    await setup(hass)
    call = await client_for(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill()))["success"]
    assert await costs(hass) == [8] * 10


async def test_changing_time_zone_and_currency_rebuilds(hass, hass_ws_client):
    await setup(hass)
    call = await client_for(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill()))["success"]
    await hass.config.async_update(time_zone="Europe/Istanbul", currency="EUR")
    await hass.async_block_till_done(wait_background_tasks=True)
    assert await costs(hass) == [8] * 10
    ids = await get_instance(hass).async_add_executor_job(list_statistic_ids, hass)
    units = {i["statistic_id"]: i["statistics_unit_of_measurement"] for i in ids}
    assert units["fatura:water_cost"] == "EUR"


@pytest.mark.expected_log('statistics could not be written')
async def test_a_statistics_failure_still_keeps_the_bill(hass, hass_ws_client, monkeypatch, caplog):
    await setup(hass)
    call = await client_for(hass, hass_ws_client)

    def broken(*_args):
        raise RuntimeError("recorder is unwell")

    monkeypatch.setattr("custom_components.fatura.async_add_external_statistics", broken)
    answer = await call(type="fatura/save", bill=bill())
    assert answer["error"]["code"] == "statistics"
    assert len((await call(type="fatura/list"))["result"]["bills"]) == 1
    assert "80" not in caplog.text.split("recorder is unwell")[0][-300:]
    caplog.clear()


async def test_ten_years_of_bills_import_quickly(hass, hass_ws_client):
    await setup(hass)
    call = await client_for(hass, hass_ws_client)
    start = dt_util.now().date() - timedelta(days=121 * 30)
    rows = []
    for kind, unit in (("su", "m3"), ("elektrik", "kWh"), ("gaz", "m3")):
        for n in range(120):
            a, b = start + timedelta(days=30 * n), start + timedelta(days=30 * (n + 1))
            rows.append(f"{kind};{a};{b};10;{unit};100;{'90' if kind == 'gaz' else ''}")
    began = dt_util.utcnow()
    text = ";".join(CSV_COLUMNS) + "\n" + "\n".join(rows)
    answer = await call(type="fatura/import", csv=text, apply=True)
    assert answer["result"]["added"] == 360
    # The panel is answered at once; Recorder writes in its own thread afterwards.
    assert (dt_util.utcnow() - began).total_seconds() < 5
    assert len(await costs(hass)) == 3600


async def test_what_a_user_without_admin_rights_can_still_see(
        hass, hass_ws_client, hass_read_only_access_token):
    """Recorder statistics are open to every user; the bills themselves are not."""
    await setup(hass)
    admin = await client_for(hass, hass_ws_client)
    assert (await admin(type="fatura/save", bill=bill()))["success"]
    await async_wait_recording_done(hass)
    other = await client_for(hass, hass_ws_client, hass_read_only_access_token)
    seen = await other(type="recorder/statistics_during_period", period="day",
                       start_time=(dt_util.utcnow() - timedelta(days=100)).isoformat(),
                       statistic_ids=["fatura:water_cost"])
    assert seen["success"] and seen["result"]["fatura:water_cost"]


async def test_the_bill_file_is_private_to_home_assistant(hass, monkeypatch):
    # The real writer must use only a temporary configuration directory.
    sandbox = await hass.async_add_executor_job(TemporaryDirectory)
    try:
        with monkeypatch.context() as patch:
            patch.setattr(hass.config, "config_dir", sandbox.name)
            entry = await setup(hass)
            store = entry.runtime_data.store
            file = Path(sandbox.name) / ".storage" / store.key
            data = {"bills": []}
            # Restore the real writer for this store only; verify the file mode,
            # not the location of HA's internal private flag.
            patch.setattr(store, "_async_write_data", MethodType(_REAL_STORE_WRITE, store))
            await store.async_save(data)

            def read_file():
                return stat.S_IMODE(file.stat().st_mode), json.loads(file.read_text("utf-8"))["data"]

            mode, saved = await hass.async_add_executor_job(read_file)
            assert mode == 0o600
            assert saved == data
    finally:
        await hass.async_add_executor_job(sandbox.cleanup)


async def test_two_screens_saving_at_once_cannot_overlap(hass, hass_ws_client):
    await setup(hass)
    one, two = await client_for(hass, hass_ws_client), await client_for(hass, hass_ws_client)
    answers = await asyncio.gather(one(type="fatura/save", bill=bill()), two(type="fatura/save", bill=bill()))
    assert sorted(a["success"] for a in answers) == [False, True]
    assert len((await one(type="fatura/list"))["result"]["bills"]) == 1


async def test_reload_during_saves_loses_nothing(hass, hass_ws_client):
    entry = await setup(hass)
    call = await client_for(hass, hass_ws_client)
    manager = entry.runtime_data
    first = hass.async_create_task(manager.save(bill()))
    await asyncio.sleep(0)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await first
    assert len((await call(type="fatura/list"))["result"]["bills"]) == 1


async def test_a_new_bill_rewrites_only_its_own_series(hass, hass_ws_client, monkeypatch):
    await setup(hass)
    call = await client_for(hass, hass_ws_client)
    written = []
    real = fatura.async_add_external_statistics
    monkeypatch.setattr(fatura, "async_add_external_statistics", lambda hass, meta, points: (
        written.append(meta["statistic_id"]), real(hass, meta, points)))
    assert (await call(type="fatura/save", bill=bill()))["success"]
    assert (await call(type="fatura/save", bill=bill(kind="electricity")))["success"]
    assert written == ["fatura:water_m3", "fatura:water_cost",
                       "fatura:electricity_kwh", "fatura:electricity_cost"]
    bills_now = (await call(type="fatura/list"))["result"]["bills"]
    water = next(b for b in bills_now if b["kind"] == "water")
    assert (await call(type="fatura/delete", bill_id=water["id"]))["success"]
    assert await costs(hass) == []


@pytest.mark.expected_log("could not be read", "Error setting up entry")
async def test_a_file_home_assistant_set_aside_stops_setup(hass):
    """Starting empty would wipe the Energy history at the next save."""
    aside = Path(hass.config.path(".storage", "fatura.bills.corrupt.2026-01-01T00:00:00+00:00"))

    def put_aside():
        aside.parent.mkdir(exist_ok=True)
        aside.write_text("broken")

    await hass.async_add_executor_job(put_aside)
    try:
        entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
        entry.add_to_hass(hass)
        assert not await hass.config_entries.async_setup(entry.entry_id)
        assert entry.state is ConfigEntryState.SETUP_ERROR
    finally:
        await hass.async_add_executor_job(aside.unlink)
