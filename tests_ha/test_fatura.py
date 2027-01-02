"""The bill book inside a real Home Assistant. All bills here are made up."""
from datetime import timedelta

from homeassistant.components.energy.data import EnergyManager
from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import statistics_during_period
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)

from custom_components.fatura.bills import CSV_COLUMNS, CSV_COLUMNS_WITH_SUBSCRIPTION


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
    key = "sources" if "sources" in EnergyManager.default_preferences() else "energy_sources"
    if key == "sources":
        for source in sources:
            source["resource"] = "electricity" if source["type"] == "grid" else source["type"]
            source["type"] = "meter"
            source.pop("cost_adjustment_day", None)
    saved = await call(type="energy/save_prefs", **{key: sources})
    assert saved["success"], saved
    checked = await call(type="energy/validate")
    assert [issue for group in checked["result"][key] for issue in group] == [], checked

    listed = (await call(type="fatura/list"))["result"]["bills"]
    gas = next(b for b in listed if b["kind"] == "gas")
    assert (await call(type="fatura/save", bill=bill | {"id": gas["id"], "cost": "200"}))["success"]
    assert await daily(hass, "fatura:gas_cost") == [20] * 10
    assert (await call(type="fatura/delete", bill_id=gas["id"]))["success"]
    assert await daily(hass, "fatura:gas_cost") == []
    assert [b["kind"] for b in hass_storage["fatura.bills"]["data"]["bills"]] == ["electricity", "water"]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert "fatura" not in hass.data["frontend_panels"]


async def test_subscriptions_and_atomic_csv_assignment(hass, hass_ws_client, hass_storage):
    """Migration keeps the old ID; overlapping contracts sum in actual Recorder."""
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)

    async def call(**message):
        await client.send_json_auto_id(message)
        return await client.receive_json()

    last = dt_util.now().date() - timedelta(days=40)
    first = last - timedelta(days=10)
    old = {"kind": "water", "first_reading": first.isoformat(), "last_reading": last.isoformat(),
           "consumption": "5", "cost": "80"}
    assert (await call(type="fatura/save", bill=old))["success"]
    previous = (await call(type="fatura/list"))["result"]["bills"][0]
    assert "subscription" not in previous
    assert await daily(hass, "fatura:water_cost") == [8] * 10

    header = ";".join(CSV_COLUMNS_WITH_SUBSCRIPTION)
    first_b, last_b = first + timedelta(days=5), last + timedelta(days=5)
    csv = (f"{header}\nSu;{first};{last};10;m3;100;;Test A\n"
           f"Su;{first_b};{last_b};20;m3;200;;Test B\n")
    protected = await call(type="fatura/import", csv=csv, apply=True)
    assert protected["error"]["code"] == "subscription_match"
    ambiguous = csv + f"Su;{first};{last};10;m3;100;;Test B\n"
    conflict = await call(type="fatura/import", csv=ambiguous, legacy_mode="assign", apply=False)
    assert conflict["error"]["code"] == "subscription_conflict"

    preview = (await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=False))["result"]
    assert (preview["added"], preview["updated"], preview["rows"][0]["action"]) == (1, 1, "assign")
    assert preview["rows"][0]["previous_cost"] == "80"
    assert await daily(hass, "fatura:water_cost") == [8] * 10
    assert (await call(type="fatura/save", bill=old | {"id": previous["id"], "cost": "90"}))["success"]
    stale = await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=True,
                       preview_token=preview["preview_token"])
    assert stale["error"]["code"] == "import_stale"
    assert await daily(hass, "fatura:water_cost") == [9] * 10

    preview = (await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=False))["result"]
    applied = (await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=True,
                          preview_token=preview["preview_token"]))["result"]
    assert (applied["added"], applied["updated"]) == (1, 1)
    assert await daily(hass, "fatura:water_cost") == [10] * 5 + [30] * 5 + [20] * 5
    assert await daily(hass, "fatura:water_m3") == [1] * 5 + [3] * 5 + [2] * 5
    listed = (await call(type="fatura/list"))["result"]["bills"]
    assert len(listed) == 2
    a = next(b for b in listed if b["subscription"] == "Test A")
    b = next(b for b in listed if b["subscription"] == "Test B")
    assert a["id"] == previous["id"]
    assert len(hass_storage["fatura.bills"]["data"]["bills"]) == 2

    duplicate = await call(type="fatura/save", bill=old | {"subscription": "test a"})
    assert duplicate["error"]["code"] == "overlap"
    again = (await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=False))["result"]
    assert (again["added"], again["updated"], again["rows"]) == (0, 0, [])
    exported = (await call(type="fatura/export"))["result"]["csv"]
    assert exported.lstrip("\ufeff").splitlines()[0] == header
    assert (await call(type="fatura/import", csv=exported, apply=True))["result"]["updated"] == 0

    # Old API callers omit subscription; the label must survive editing.
    changed = {"kind": "water", "first_reading": first_b.isoformat(), "last_reading": last_b.isoformat(),
               "consumption": "30", "cost": "300", "id": b["id"]}
    assert (await call(type="fatura/save", bill=changed))["success"]
    assert await daily(hass, "fatura:water_cost") == [10] * 5 + [40] * 5 + [30] * 5
    changed_bill = next(row for row in (await call(type="fatura/list"))["result"]["bills"] if row["id"] == b["id"])
    assert changed_bill["subscription"] == "Test B"
    assert (await call(type="fatura/delete", bill_id=b["id"]))["success"]
    assert await daily(hass, "fatura:water_cost") == [10] * 10
    assert await daily(hass, "fatura:water_m3") == [1] * 10


async def test_assignment_of_unchanged_legacy_zero_bill(hass, hass_ws_client, hass_storage):
    last = dt_util.now().date() - timedelta(days=40)
    first = last - timedelta(days=10)
    old = {"id": "legacy-zero", "kind": "gas", "first_reading": first.isoformat(), "last_reading": last.isoformat(),
           "consumption": "0", "energy": "0", "cost": "0"}
    hass_storage["fatura.bills"] = {"version": 1, "minor_version": 1, "key": "fatura.bills",
                                    "data": {"bills": [old]}}
    entry = MockConfigEntry(domain="fatura", title="Fatura Takibi", unique_id="fatura", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)

    async def call(**message):
        await client.send_json_auto_id(message)
        return await client.receive_json()

    header = ";".join(CSV_COLUMNS_WITH_SUBSCRIPTION)
    csv = f"{header}\nDoğalgaz;{first};{last};0;m3;0;0;Test A\n"
    assert (await call(type="fatura/import", csv=csv, apply=False))["error"]["code"] == "zero_cost"
    preview = (await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=False))["result"]
    assert preview["updated"] == 1 and preview["added"] == 0
    assert (await call(type="fatura/import", csv=csv, legacy_mode="assign", apply=True,
                       preview_token=preview["preview_token"]))["success"]
    listed = (await call(type="fatura/list"))["result"]["bills"]
    assert len(listed) == 1 and listed[0]["id"] == old["id"]
    assert listed[0]["cost"] == "0" and listed[0]["subscription"] == "Test A"
    new_csv = f"{header}\nDoğalgaz;{last};{last + timedelta(days=1)};0;m3;0;0;Test A\n"
    assert (await call(type="fatura/import", csv=new_csv, legacy_mode="assign", apply=False))["error"]["code"] == "zero_cost"
    assert (await call(type="fatura/list"))["result"]["bills"][0]["id"] == old["id"]
