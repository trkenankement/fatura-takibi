"""Adds this integration's statistics to the Energy dashboard, when asked.

Previous integration sources are replaced only after explicit confirmation.
"""
from homeassistant.components.energy import data as energy_data
from homeassistant.components.energy.data import async_get_manager

# Core 2027.1 stores resource-tagged sources internally. WebSocket legacy keys
# are still supported temporarily, but EnergyManager no longer accepts them.
if hasattr(energy_data, "ENERGY_SOURCE_SCHEMA"):
    ENERGY_SOURCE_SCHEMA = energy_data.ENERGY_SOURCE_SCHEMA
    _SOURCES_KEY = "energy_sources"
else:
    from homeassistant.components.energy.resources import ENERGY_SOURCE_SCHEMA

    _SOURCES_KEY = "sources"

from .const import DOMAIN

_OLD = "energy_ledger:"


def _stat(source):
    return str(source.get("stat_energy_from") or "")


def _meter_kind(source):
    """Resource of a meter; production, storage and home are not meters."""
    if _SOURCES_KEY == "sources":
        return source.get("resource") if source.get("type") == "meter" else None
    return {"grid": "electricity", "gas": "gas", "water": "water"}.get(source.get("type"))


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
                   "number_energy_price_export": None}
        if _SOURCES_KEY == "energy_sources":
            source["cost_adjustment_day"] = 0.0
    if _SOURCES_KEY == "sources":
        source.update(resource=kind, type="meter")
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
    current = list((manager.data or {}).get(_SOURCES_KEY, []))
    prefer_gas_energy = any(_meter_kind(source) == "gas" and _stat(source) in
                            {"energy_ledger:gas_consumption_kwh", "fatura:gas_kwh"} for source in current)
    wanted = _wanted(bills, prefer_gas_energy=prefer_gas_energy)
    complete_kinds = {kind for kind, _source_, complete in wanted if complete}
    legacy = [source for source in current if _stat(source).startswith(_OLD)]
    old = [source for source in legacy if replace_legacy and _meter_kind(source) in complete_kinds]
    keep = [source for source in current if source not in old]
    add, present, others, incomplete = [], [], [], []
    for kind, source, complete in wanted:
        same = [s for s in keep if _meter_kind(s) == kind and _stat(s)]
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
        await manager.async_update({_SOURCES_KEY: keep + new})
        present += [kind for kind, _source_ in add]
        add, old = [], []
    return {"add": [kind for kind, _source_ in add], "remove": [_stat(source) for source in old],
            "legacy": [_stat(source) for source in legacy if source in keep],
            "present": present, "others": others, "incomplete": incomplete}
