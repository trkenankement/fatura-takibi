"""Sidebar panel and its admin-only WebSocket commands."""
import hashlib
from pathlib import Path

import probatio as vol
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import callback

from .bills import BillError, describe, export_csv, gaps, monthly_costs, parse_csv, stream_key, year_change
from .const import DOMAIN, NAME, PANEL_PATH
from .energy import async_energy

FRONTEND = Path(__file__).parent / "frontend"
# A new address whenever the panel changes, so browsers never run a stale one.
# Read at import: Home Assistant imports integrations in an executor.
ASSETS_URL = f"/{DOMAIN}_assets/{hashlib.sha256((FRONTEND / 'panel.js').read_bytes()).hexdigest()[:12]}"

_BILL = vol.Schema({
    vol.Optional("id"): str, vol.Required("kind"): str,
    vol.Required("first_reading"): str, vol.Required("last_reading"): str,
    vol.Optional("unit"): str, vol.Optional("consumption"): str,
    vol.Optional("energy"): str, vol.Required("cost"): str,
    vol.Optional("subscription"): str,
})


async def async_setup(hass):
    await hass.http.async_register_static_paths([StaticPathConfig(ASSETS_URL, str(FRONTEND), True)])
    for command in (ws_list, ws_save, ws_delete, ws_import, ws_export, ws_energy):
        websocket_api.async_register_command(hass, command)


async def async_show(hass):
    await panel_custom.async_register_panel(
        hass, frontend_url_path=PANEL_PATH, webcomponent_name="fatura-panel",
        sidebar_title=NAME, sidebar_icon="mdi:receipt-text-outline",
        module_url=f"{ASSETS_URL}/panel.js", require_admin=True)


@callback
def async_hide(hass):
    frontend.async_remove_panel(hass, PANEL_PATH)


def _manager(hass):
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return entry.runtime_data
    raise BillError("not_loaded")


def _overview(stored, currency):
    """Everything the panel shows, worked out in an executor."""
    bills = sorted(stored, key=lambda b: (b["last_reading"], b["kind"]), reverse=True)
    shown, seen = [], set()
    for bill in bills:
        item = describe(bill)
        key = stream_key(bill)
        if key not in seen:  # compare the newest bill of each subscription only
            seen.add(key)
            item["year_change"] = year_change(stored, bill)
        shown.append(item)
    return {"currency": currency, "bills": shown, "months": monthly_costs(stored), "gaps": gaps(stored)}


async def _answer(connection, msg, action):
    """Send the result, or the reason a bill was refused."""
    try:
        result = await action()
    except BillError as err:
        where = {"field": err.field, "row": err.row}
        connection.send_message({"id": msg["id"], "type": "result", "success": False, "error": {
            "code": err.code, "message": err.code,
            "translation_placeholders": {k: str(v) for k, v in where.items() if v is not None}}})
    else:
        connection.send_result(msg["id"], result)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "fatura/list"})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    async def action():
        stored = list(_manager(hass).bills)
        return await hass.async_add_executor_job(_overview, stored, hass.config.currency)
    await _answer(connection, msg, action)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "fatura/save", vol.Required("bill"): _BILL})
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    await _answer(connection, msg, lambda: _manager(hass).save(msg["bill"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "fatura/delete", vol.Required("bill_id"): str})
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    await _answer(connection, msg, lambda: _manager(hass).delete(msg["bill_id"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "fatura/import", vol.Required("csv"): str,
                                  vol.Required("apply"): bool,
                                  vol.Optional("legacy_mode", default="protect"): str,
                                  vol.Optional("preview_token"): str})
@websocket_api.async_response
async def ws_import(hass, connection, msg):
    async def action():
        manager = _manager(hass)
        incoming = await hass.async_add_executor_job(
            parse_csv, msg["csv"], manager.today(), msg["legacy_mode"] == "assign")
        return await manager.import_bills(incoming, apply=msg["apply"],
                                          legacy_mode=msg["legacy_mode"],
                                          preview_token=msg.get("preview_token"))
    await _answer(connection, msg, action)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "fatura/export"})
@websocket_api.async_response
async def ws_export(hass, connection, msg):
    async def action():
        manager = _manager(hass)
        text = await hass.async_add_executor_job(export_csv, list(manager.bills))
        return {"filename": f"fatura-takibi-{manager.today().isoformat()}.csv", "csv": text}
    await _answer(connection, msg, action)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "fatura/energy", vol.Required("apply"): bool,
                                  vol.Optional("replace_legacy", default=False): bool})
@websocket_api.async_response
async def ws_energy(hass, connection, msg):
    async def action():
        manager = _manager(hass)
        async with manager.lock:
            return await async_energy(hass, manager.bills, apply=msg["apply"],
                                      replace_legacy=msg["replace_legacy"])
    await _answer(connection, msg, action)
