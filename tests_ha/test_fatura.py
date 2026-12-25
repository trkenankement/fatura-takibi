"""The bill book inside a real Home Assistant. All bills here are made up."""
from datetime import timedelta

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import statistics_during_period
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)

from custom_components.fatura.bills import CSV_COLUMNS


async def daily(hass, statistic_id):
    await async_wait_recording_done(hass)
    rows = await get_instance(hass).async_add_executor_job(
        statistics_during_period, hass, dt_util.utcnow() - timedelta(days=800), None,
        {statistic_id}, "day", None, {"change"})
    return [round(row["change"], 6) for row in rows.get(statistic_id, []) if row["change"]]


async def test_add_import_correct_and_delete(hass, hass_ws_client, hass_storage):
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert "fatura" in hass.data["frontend_panels"]
    # Before the web server starts: the newest releases add routes while loading.
    assert await async_setup_component(hass, "energy", {})
    client = await hass_ws_client(hass)

    async def call(**message):
        await client.send_json_auto_id(message)
        return await client.receive_json()

    last = dt_util.now().date() - timedelta(days=40)
    first = last - timedelta(days=10)
    bill = {"kind": "gas", "first_reading": first.isoformat(), "last_reading": last.isoformat(),
            "consumption": "10", "energy": "100", "cost": "150"}
    assert (await call(type="fatura/save", bill=bill))["success"]
    assert await daily(hass, "fatura:gas_cost") == [15] * 10
    assert await daily(hass, "fatura:gas_kwh") == [10] * 10
    assert await daily(hass, "fatura:gas_m3") == [1] * 10

    refused = await call(type="fatura/save", bill=bill)
    assert refused["error"]["code"] == "overlap"

    text = (";".join(CSV_COLUMNS) + "\n"
            f"Su;{first.isoformat()};{last.isoformat()};5;m3;80;\n")
    preview = await call(type="fatura/import", csv=text, apply=False)
    rows = preview["result"].pop("rows")
    assert preview["result"] == {"added": 1, "updated": 0, "total": 1}
    assert [(row["action"], row["kind"], row["cost"]) for row in rows] == [("add", "water", "80")]
    assert await daily(hass, "fatura:water_cost") == []
    assert (await call(type="fatura/import", csv=text, apply=True))["success"]
    assert await daily(hass, "fatura:water_cost") == [8] * 10

    # The Energy dashboard accepts these statistics without complaints.
    power = {"kind": "electricity", "first_reading": first.isoformat(),
             "last_reading": last.isoformat(), "consumption": "50", "cost": "120"}
    assert (await call(type="fatura/save", bill=power))["success"]
    await async_wait_recording_done(hass)
    sources = [
        {"type": "grid", "stat_energy_from": "fatura:electricity_kwh",
         "stat_cost": "fatura:electricity_cost", "stat_energy_to": None,
         "entity_energy_price": None, "number_energy_price": None, "stat_compensation": None,
         "entity_energy_price_export": None, "number_energy_price_export": None,
         "cost_adjustment_day": 0.0},
        {"type": "gas", "stat_energy_from": "fatura:gas_kwh", "stat_cost": "fatura:gas_cost",
         "entity_energy_price": None, "number_energy_price": None},
        {"type": "water", "stat_energy_from": "fatura:water_m3", "stat_cost": "fatura:water_cost",
         "entity_energy_price": None, "number_energy_price": None},
    ]
    saved = await call(type="energy/save_prefs", energy_sources=sources)
    assert saved["success"], saved
    checked = await call(type="energy/validate")
    assert [issue for group in checked["result"]["energy_sources"] for issue in group] == [], checked

    listed = (await call(type="fatura/list"))["result"]["bills"]
    gas = next(b for b in listed if b["kind"] == "gas")
    assert (await call(type="fatura/save", bill=bill | {"id": gas["id"], "cost": "200"}))["success"]
    assert await daily(hass, "fatura:gas_cost") == [20] * 10
    assert (await call(type="fatura/delete", bill_id=gas["id"]))["success"]
    assert await daily(hass, "fatura:gas_cost") == []
    assert [b["kind"] for b in hass_storage["fatura.bills"]["data"]["bills"]] == ["electricity", "water"]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert "fatura" not in hass.data["frontend_panels"]
