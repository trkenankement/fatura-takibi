"""Adds this integration's statistics to the Energy dashboard, when asked.

Energy Ledger sources are replaced only when explicitly requested after migration.
"""
from homeassistant.components.energy.data import ENERGY_SOURCE_SCHEMA, async_get_manager

from .const import DOMAIN

_OLD = "energy_ledger:"


def _stat(source):
    return str(source.get("stat_energy_from") or "")


def _source(kind, unit_key):
    """A complete Energy dashboard source for one kind."""
    source = {
        "type": "grid" if kind == "electricity" else kind,
        "stat_energy_from": f"{DOMAIN}:{kind}_{unit_key}",
        "stat_cost": f"{DOMAIN}:{kind}_cost",
        "entity_energy_price": None,
        "number_energy_price": None,
    }
    if kind == "electricity":
        source |= {"stat_energy_to": None, "stat_compensation": None, "entity_energy_price_export": None,
                   "number_energy_price_export": None, "cost_adjustment_day": 0.0}
    return source


def _wanted(bills, *, prefer_gas_energy=False):
    """[(kind, source, complete)] for the kinds that have bills."""
    result = []
    for kind, unit_key in (("electricity", "kwh"), ("gas", None), ("water", "m3")):
        own = [bill for bill in bills if bill["kind"] == kind]
        if not own:
            continue
        complete = True
        if kind == "gas":
            # One unit only: with both, the dashboard would count the gas twice.
            volume = sum(bill["consumption"] is not None for bill in own)
            energy = sum(bill["energy"] is not None for bill in own)
            unit_key = "kwh" if energy > volume or (energy == volume and prefer_gas_energy) else "m3"
            complete = max(volume, energy) == len(own)
        result.append((kind, _source(kind, unit_key), complete))
    return result


async def async_energy(hass, bills, *, apply, replace_legacy=False):
    """What adding to the Energy dashboard would do; do it if ``apply``."""
    manager = await async_get_manager(hass)
    current = list((manager.data or {}).get("energy_sources", []))
    prefer_gas_energy = any(source["type"] == "gas" and _stat(source) in
                            {"energy_ledger:gas_consumption_kwh", "fatura:gas_kwh"} for source in current)
    wanted = _wanted(bills, prefer_gas_energy=prefer_gas_energy)
    complete_types = {source["type"] for _, source, complete in wanted if complete}
    legacy = [source for source in current if _stat(source).startswith(_OLD)]
    old = [source for source in legacy if replace_legacy and source["type"] in complete_types]
    keep = [source for source in current if source not in old]
    add, present, others, incomplete = [], [], [], []
    for kind, source, complete in wanted:
        same = [s for s in keep if s["type"] == source["type"] and _stat(s)]
        if any(_stat(s).startswith(f"{DOMAIN}:{kind}_") for s in same):
            present.append(kind)
            continue
        if any(s in legacy for s in same):
            continue
        add.append((kind, source))
        if same:
            others.append(kind)
        if not complete:
            incomplete.append(kind)
    if apply and (add or old):
        new = [source for _kind, source in add]
        ENERGY_SOURCE_SCHEMA(new)  # the user's own entries are written back untouched
        await manager.async_update({"energy_sources": keep + new})
        present += [kind for kind, _source_ in add]
        add, old = [], []
    return {"add": [kind for kind, _source_ in add], "remove": [_stat(source) for source in old],
            "legacy": [_stat(source) for source in legacy if source in keep],
            "present": present, "others": others, "incomplete": incomplete}
