"""Energy dashboard setup, sensors, export and repairs of 2.0. All bills are made up."""
from datetime import timedelta

from homeassistant.components.energy.data import EnergyManager, async_get_manager
from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import list_statistic_ids
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)

from custom_components.fatura.bills import CSV_COLUMNS


def bill(**changes):
    last = dt_util.now().date() - timedelta(days=40)
    return {"kind": "water", "first_reading": (last - timedelta(days=10)).isoformat(),
            "last_reading": last.isoformat(), "consumption": "5", "cost": "80"} | changes


async def setup(hass, hass_ws_client, token=None):
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass, token) if token else await hass_ws_client(hass)

    async def call(**message):
        await client.send_json_auto_id(message)
        return await client.receive_json()

    return entry, call


def sources_key():
    return "sources" if "sources" in EnergyManager.default_preferences() else "energy_sources"


def grid(statistic):
    source = {"type": "grid", "stat_energy_from": statistic, "stat_energy_to": None, "stat_cost": None,
            "entity_energy_price": None, "number_energy_price": None, "stat_compensation": None,
            "entity_energy_price_export": None, "number_energy_price_export": None,
            "cost_adjustment_day": 0.0}
    if sources_key() == "sources":
        source.update(resource="electricity", type="meter")
        source.pop("cost_adjustment_day")
    return source


async def test_one_button_adds_to_the_energy_dashboard_and_keeps_the_rest(hass, hass_ws_client):
    _entry, call = await setup(hass, hass_ws_client)
    for data in (bill(), bill(kind="electricity", consumption="50"),
                 bill(kind="gas", consumption="10", energy="100")):
        assert (await call(type="fatura/save", bill=data))["success"]
    manager = await async_get_manager(hass)
    meter = grid("sensor.real_meter")
    key = sources_key()
    device_key = "devices" if key == "sources" else "device_consumption"
    device = {"stat_consumption": "sensor.fridge"}
    if key == "sources":
        device["resource"] = "electricity"
    await manager.async_update({key: [meter, grid("energy_ledger:abc_electricity")],
                                device_key: [device]})

    safe = (await call(type="fatura/energy", apply=False))["result"]
    assert safe["add"] == ["gas", "water"] and not safe["remove"]
    planned = (await call(type="fatura/energy", apply=False, replace_legacy=True))["result"]
    assert planned["add"] == ["electricity", "gas", "water"]
    assert planned["remove"] == ["energy_ledger:abc_electricity"]
    assert planned["others"] == ["electricity"] and planned["present"] == []
    assert len((await async_get_manager(hass)).data[key]) == 2

    done = (await call(type="fatura/energy", apply=True, replace_legacy=True))["result"]
    assert done["add"] == [] and done["present"] == ["electricity", "gas", "water"]
    data = (await async_get_manager(hass)).data
    assert [s["stat_energy_from"] for s in data[key]] == [
        "sensor.real_meter", "fatura:electricity_kwh", "fatura:gas_m3", "fatura:water_m3"]
    assert data[key][0] == meter
    assert data[device_key] == [device]
    # Pressing again changes nothing, and Home Assistant finds no issue with our entries.
    assert (await call(type="fatura/energy", apply=True))["result"]["add"] == []
    assert len((await async_get_manager(hass)).data[key]) == 4
    await async_wait_recording_done(hass)  # Recorder writes in its own thread
    checked = (await call(type="energy/validate"))["result"][key]
    assert [issue for group in checked[1:] for issue in group] == []


async def test_gas_with_only_energy_uses_kwh(hass, hass_ws_client):
    _entry, call = await setup(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill(kind="gas", unit="kWh", consumption="100")))["success"]
    assert (await call(type="fatura/energy", apply=True))["success"]
    data = (await async_get_manager(hass)).data
    assert data[sources_key()][0]["stat_energy_from"] == "fatura:gas_kwh"


async def test_resource_tagged_sources_keep_heat_solar_fixed_costs_and_devices(hass, hass_ws_client):
    if sources_key() != "sources":
        pytest.skip("Resource-tagged preferences require Home Assistant 2027.1")
    _entry, call = await setup(hass, hass_ws_client)
    for value in (bill(kind="electricity", consumption="50"),
                  bill(kind="gas", consumption="10", energy="100"), bill()):
        assert (await call(type="fatura/save", bill=value))["success"]
    manager = await async_get_manager(hass)
    heat = {"resource": "heat", "type": "meter", "stat_energy_from": "sensor.heat",
            "stat_cost": None, "entity_energy_price": None, "number_energy_price": None}
    solar = {"resource": "electricity", "type": "production",
             "stat_energy_from": "sensor.solar", "config_entry_solar_forecast": None}
    devices = [{"resource": "gas", "stat_consumption": "sensor.stove"}]
    fixed = [{"id": "standing", "resource": "water", "name": "Standing charge",
              "number_amount": 10.0, "entity_amount": None, "period": "month"}]
    old_gas = {"resource": "gas", "type": "meter",
               "stat_energy_from": "energy_ledger:gas_consumption_kwh",
               "stat_cost": None, "entity_energy_price": None, "number_energy_price": None}
    await manager.async_update({"sources": [heat, solar, old_gas],
                                "devices": devices, "fixed_costs": fixed})
    preview = (await call(type="fatura/energy", apply=False, replace_legacy=True))["result"]
    assert preview["add"] == ["electricity", "gas", "water"]
    assert preview["others"] == []
    assert preview["remove"] == ["energy_ledger:gas_consumption_kwh"]
    assert manager.data["sources"] == [heat, solar, old_gas]
    done = await call(type="fatura/energy", apply=True, replace_legacy=True)
    assert done["success"], done
    assert manager.data["sources"][:2] == [heat, solar]
    assert manager.data["devices"] == devices
    assert manager.data["fixed_costs"] == fixed
    assert [(s["resource"], s["type"], s["stat_energy_from"])
            for s in manager.data["sources"][2:]] == [
        ("electricity", "meter", "fatura:electricity_kwh"),
        ("gas", "meter", "fatura:gas_kwh"),
        ("water", "meter", "fatura:water_m3"),
    ]
    again = await call(type="fatura/energy", apply=True, replace_legacy=True)
    assert again["result"]["add"] == []
    assert len(manager.data["sources"]) == 5
    # Remove the synthetic fixed-cost sensor so its next-month charge timer
    # is cancelled before the older test harness checks for pending timers.
    await manager.async_update({"fixed_costs": []})
    await hass.async_block_till_done()


async def test_sensors_follow_the_newest_bill(hass, hass_ws_client):
    entry, call = await setup(hass, hass_ws_client)
    registry = er.async_get(hass)

    def state(key):
        entity_id = registry.async_get_entity_id("sensor", "fatura", f"{entry.entry_id}_{key}")
        return hass.states.get(entity_id)

    assert state("water_cost").state == "unknown"
    assert (await call(type="fatura/save", bill=bill()))["success"]
    await hass.async_block_till_done()
    assert float(state("water_cost").state) == 80
    assert state("water_cost").attributes["unit_of_measurement"] == hass.config.currency
    assert float(state("water_daily").state) == 0.5
    assert state("water_last_reading").state == bill()["last_reading"]
    assert state("gas_cost").state == "unknown"
    listed = (await call(type="fatura/list"))["result"]["bills"]
    assert (await call(type="fatura/delete", bill_id=listed[0]["id"]))["success"]
    await hass.async_block_till_done()
    assert state("water_cost").state == "unknown"
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert state("water_cost").state == "unavailable"


async def test_export_and_overview(hass, hass_ws_client):
    _entry, call = await setup(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill()))["success"]
    exported = (await call(type="fatura/export"))["result"]
    assert exported["filename"].startswith("fatura-takibi-") and exported["filename"].endswith(".csv")
    assert exported["csv"].lstrip("\ufeff").split("\r\n")[0] == ";".join(CSV_COLUMNS)
    again = (await call(type="fatura/import", csv=exported["csv"], apply=True))["result"]
    assert (again["added"], again["updated"], again["rows"]) == (0, 0, [])
    overview = (await call(type="fatura/list"))["result"]
    assert sum(m["costs"].get("water", 0) for m in overview["months"]) == pytest.approx(80)
    assert overview["gaps"] == [] and overview["bills"][0]["year_change"] is None


@pytest.mark.expected_log("Unauthorized")
async def test_new_commands_are_for_administrators(hass, hass_ws_client, hass_read_only_access_token):
    _entry, call = await setup(hass, hass_ws_client, hass_read_only_access_token)
    for message in ({"type": "fatura/export"}, {"type": "fatura/energy", "apply": True}):
        assert (await call(**message))["error"]["code"] == "unauthorized"


@pytest.mark.expected_log("could not be read", "Error setting up entry")
async def test_a_damaged_file_raises_a_repair_that_goes_away(hass, hass_storage):
    hass_storage["fatura.bills"] = {"version": 1, "minor_version": 1, "key": "fatura.bills",
                                    "data": {"bills": "broken"}}
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(entry.entry_id)
    issues = ir.async_get(hass)
    assert issues.async_get_issue("fatura", "damaged_file")
    hass_storage["fatura.bills"]["data"] = {"bills": []}
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert issues.async_get_issue("fatura", "damaged_file") is None


async def test_statistic_names_follow_the_language(hass, hass_ws_client):
    hass.config.language = "tr"
    _entry, call = await setup(hass, hass_ws_client)
    assert (await call(type="fatura/save", bill=bill()))["success"]

    async def names():
        await async_wait_recording_done(hass)
        found = await get_instance(hass).async_add_executor_job(list_statistic_ids, hass)
        return {item["statistic_id"]: item["name"] for item in found}

    assert (await names())["fatura:water_m3"] == "Su tüketimi"
    await hass.config.async_update(language="en")
    await hass.async_block_till_done(wait_background_tasks=True)
    assert (await names())["fatura:water_m3"] == "Water use"
