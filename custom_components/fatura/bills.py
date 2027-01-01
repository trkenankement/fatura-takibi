"""Bills, their daily split and the CSV file. No Home Assistant imports."""
import calendar
import csv
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from io import StringIO
import re
from uuid import uuid4

# Consumption unit printed for each kind. Gas is billed by energy (kWh) and may
# also carry the metered volume (m³).
KINDS = {"electricity": "kWh", "gas": "m³", "water": "m³"}
CSV_COLUMNS = ("fatura_turu", "ilk_okuma_tarihi", "son_okuma_tarihi", "tuketim_miktari",
               "tuketim_birimi", "tuketim_bedeli_vergiler_dahil_tl", "dogalgaz_enerji_kwh")
# series key -> (kind, bill field, unit or None for the currency, unit class, names)
SERIES = {
    "electricity_kwh": ("electricity", "consumption", "kWh", "energy",
                        {"tr": "Elektrik tüketimi", "en": "Electricity use"}),
    "electricity_cost": ("electricity", "cost", None, None, {"tr": "Elektrik maliyeti", "en": "Electricity cost"}),
    "gas_m3": ("gas", "consumption", "m³", "volume", {"tr": "Doğal gaz tüketimi (m³)", "en": "Gas use (m³)"}),
    "gas_kwh": ("gas", "energy", "kWh", "energy", {"tr": "Doğal gaz tüketimi (kWh)", "en": "Gas use (kWh)"}),
    "gas_cost": ("gas", "cost", None, None, {"tr": "Doğal gaz maliyeti", "en": "Gas cost"}),
    "water_m3": ("water", "consumption", "m³", "volume", {"tr": "Su tüketimi", "en": "Water use"}),
    "water_cost": ("water", "cost", None, None, {"tr": "Su maliyeti", "en": "Water cost"}),
}
_EXPORT_NAMES = {"electricity": "Elektrik", "gas": "Doğalgaz", "water": "Su"}
MAX_DAYS = 366
MAX_BILLS = 2000
MAX_CSV = 200_000

_KIND_NAMES = {"elektrik": "electricity", "electricity": "electricity", "dogalgaz": "gas",
               "gaz": "gas", "gas": "gas", "naturalgas": "gas", "su": "water", "water": "water"}
_UNITS = {"kwh": "kWh", "m3": "m³", "m³": "m³", "sm3": "m³", "sm³": "m³"}


class BillError(ValueError):
    """``code`` is a short reason the panel translates; ``row`` a CSV line."""

    def __init__(self, code, *, field=None, row=None):
        super().__init__(code)
        self.code, self.field, self.row = code, field, row


def _plain(text):
    """Fold case and Turkish letters: "Doğal Gaz" -> "dogalgaz"."""
    table = str.maketrans("çğıöşü", "cgiosu")
    return re.sub(r"[\s_-]", "", str(text).replace("İ", "i").casefold().translate(table))


def parse_date(value, field):
    text = str(value or "").strip()
    for pattern in ("%Y-%m-%d", "%d.%m.%Y", "%d/%m/%Y"):
        try:
            result = datetime.strptime(text, pattern).date()
        except ValueError:
            continue
        if result.year >= 2000:
            return result
    raise BillError("date", field=field)


def parse_number(value, field, *, stored=False):
    """Accept 1850,40 / 1850.40 / 1.850,40. Refuse a typed value such as 1.850,
    which could mean 1850 or 1.85. A stored value is already unambiguous."""
    text = str(value if value is not None else "").strip()
    if re.fullmatch(r"[0-9]{1,3}(\.[0-9]{3})+,[0-9]{1,6}", text):
        text = text.replace(".", "")
    elif not stored and re.fullmatch(r"[1-9][0-9]{0,2}\.[0-9]{3}", text):
        raise BillError("ambiguous", field=field)
    if not re.fullmatch(r"[0-9]{1,9}([.,][0-9]{1,6})?", text):
        raise BillError("number", field=field)
    return Decimal(text.replace(",", "."))


def make_bill(data, today, *, row=None, stored=False):
    """Validate one bill from the form, the CSV file or storage.

    A stored bill was accepted once, so a clock that has gone back does not
    refuse it.
    """
    def number(value, field):
        return parse_number(value, field, stored=stored)

    try:
        if not isinstance(data, dict):
            raise BillError("kind", field="kind")
        if stored and not (isinstance(data.get("id"), str) and data["id"]):
            raise BillError("missing")
        kind = _KIND_NAMES.get(_plain(data.get("kind", "")))
        if kind is None:
            raise BillError("kind", field="kind")
        first = parse_date(data.get("first_reading"), "first_reading")
        last = parse_date(data.get("last_reading"), "last_reading")
        if not 0 < (last - first).days <= MAX_DAYS or (not stored and last > today):
            raise BillError("period", field="last_reading")
        unit = _UNITS.get(_plain(data.get("unit") or KINDS[kind]))
        raw, energy_raw = data.get("consumption"), data.get("energy")
        consumption = energy = None
        if kind == "gas":
            if unit == "kWh":  # only the energy is known
                energy = number(raw if raw not in (None, "") else energy_raw, "consumption")
                if raw not in (None, "") and energy_raw not in (None, "") \
                        and number(energy_raw, "energy") != energy:
                    raise BillError("conflict", field="energy")
            elif unit == "m³":
                if raw not in (None, ""):
                    consumption = number(raw, "consumption")
                if energy_raw not in (None, ""):
                    energy = number(energy_raw, "energy")
                if consumption is None and energy is None:
                    raise BillError("number", field="consumption")
            else:
                raise BillError("unit", field="unit")
        else:
            if unit != KINDS[kind]:
                raise BillError("unit", field="unit")
            if energy_raw not in (None, ""):
                raise BillError("energy", field="energy")
            consumption = number(raw, "consumption")
        cost = number(data.get("cost"), "cost")
        if not stored and cost == 0:
            raise BillError("zero_cost", field="cost")
    except BillError as err:
        err.row = row
        raise
    return {"id": data.get("id") or uuid4().hex, "kind": kind,
            "first_reading": first.isoformat(), "last_reading": last.isoformat(),
            "consumption": None if consumption is None else str(consumption),
            "energy": None if energy is None else str(energy), "cost": str(cost)}


def sort_key(bill):
    return bill["kind"], bill["first_reading"]


def load_bills(stored):
    """The bills of the stored file, or BillError if it is not what was written."""
    bills = stored.get("bills") if isinstance(stored, dict) else None
    if not isinstance(bills, list):
        raise BillError("csv")
    return check([make_bill(bill, None, stored=True) for bill in bills])


def check(bills):
    """Periods of one kind must not overlap; sharing a reading day is normal."""
    if len(bills) > MAX_BILLS:
        raise BillError("full")
    if len({bill["id"] for bill in bills}) != len(bills):
        raise BillError("duplicate")
    ordered = sorted(bills, key=sort_key)
    for before, after in zip(ordered, ordered[1:], strict=False):
        if before["kind"] == after["kind"] and after["first_reading"] < before["last_reading"]:
            raise BillError("overlap", field="first_reading")
    return ordered


def merge(existing, incoming):
    """Add CSV bills; the same kind and period replaces the stored bill.

    Returns (bills, added, updated).
    """
    result = {(b["kind"], b["first_reading"], b["last_reading"]): b for b in existing}
    added = updated = 0
    seen = set()
    for bill in incoming:
        key = bill["kind"], bill["first_reading"], bill["last_reading"]
        if key in seen:
            raise BillError("duplicate")
        seen.add(key)
        old = result.get(key)
        if old is None:
            added += 1
        elif old | {"id": None} != bill | {"id": None}:
            updated += 1
        result[key] = bill if old is None else bill | {"id": old["id"]}
    return check(list(result.values())), added, updated


def parse_csv(text, today):
    if not isinstance(text, str) or len(text) > MAX_CSV:
        raise BillError("csv")
    text = text.lstrip("\ufeff")
    if not text.strip() or "\x00" in text:
        raise BillError("csv")
    header_line = text.splitlines()[0]
    delimiter = max(";\t,", key=header_line.count)
    reader = csv.reader(StringIO(text), delimiter=delimiter, strict=True)
    try:
        rows = [(reader.line_num, fields) for fields in reader]
    except csv.Error as err:
        raise BillError("csv") from err
    header = [name.strip().lower() for name in rows[0][1]]
    named = [name for name in header if name]
    if sorted(named) != sorted(CSV_COLUMNS):
        raise BillError("header", row=1)
    names = dict(zip(CSV_COLUMNS, ("kind", "first_reading", "last_reading", "consumption",
                                   "unit", "cost", "energy"), strict=True))
    bills = []
    for line, fields in rows[1:]:
        if not any(field.strip() for field in fields):
            continue
        # An unquoted "1850,40" in a comma file would silently shift the columns.
        if len(fields) > len(header):
            raise BillError("columns", row=line)
        data = {names[name]: value.strip() for name, value in zip(header, fields, strict=False) if name}
        bills.append(make_bill(data, today, row=line))
    if not bills:
        raise BillError("csv")
    return bills


def days_of(bill):
    return (date.fromisoformat(bill["last_reading"]) - date.fromisoformat(bill["first_reading"])).days


def daily_shares(bill, field):
    """(day, amount) from the first reading day up to the day before the last.

    Differences of rounded running totals, so the days add up to the bill.
    """
    total, days = Decimal(bill[field]), days_of(bill)
    first = date.fromisoformat(bill["first_reading"])
    done = Decimal(0)
    for index in range(1, days + 1):
        upto = (total * index / days).quantize(Decimal("0.000001"))
        yield first + timedelta(days=index - 1), upto - done
        done = upto


def daily_amounts(bills, kind, field):
    """{day: amount} of one kind over all its bills."""
    amounts = {}
    for bill in bills:
        if bill["kind"] == kind and bill[field] is not None:
            amounts.update(daily_shares(bill, field))
    return amounts


def daily_series(bills, key, tz):
    """One point per local day, with the running total Home Assistant expects.

    Days no bill covers get no point. A zero point the day before the first
    share gives the first day its own change.
    """
    kind, field, *_ = SERIES[key]
    amounts = daily_amounts(bills, kind, field)
    if not amounts:
        return []
    amounts[min(amounts) - timedelta(days=1)] = Decimal(0)
    total, points = Decimal(0), []
    for day in sorted(amounts):
        total += amounts[day]
        start = datetime(day.year, day.month, day.day, tzinfo=tz).astimezone(timezone.utc)
        # Recorder takes whole UTC hours: in a zone such as India's, 00:30 local.
        start += timedelta(minutes=-start.minute % 60)
        state = float(amounts[day])
        if points and points[-1]["start"] == start:  # a zone once skipped a whole day
            state += points.pop()["state"]
        points.append({"start": start, "state": state, "sum": float(total)})
    return points


def describe(bill):
    """A bill with the figures the panel shows."""
    days = days_of(bill)
    cost = Decimal(bill["cost"])
    basis = bill["energy"] if bill["kind"] == "gas" and bill["energy"] is not None else bill["consumption"]
    amount = Decimal(basis)
    unit = "kWh" if bill["kind"] == "gas" and bill["energy"] is not None else KINDS[bill["kind"]]
    return bill | {
        "days": days, "amount": float(amount), "unit": unit,
        "daily_amount": float(amount / days), "daily_cost": float(cost / days),
        "unit_price": float(cost / amount) if amount else None,
    }


def monthly_costs(bills, months=12):
    """Cost per calendar month and kind from the daily split, newest month last.

    A month is partial when a kind does not cover all its days, counted from the
    month of that kind's first bill on.
    """
    per_kind = {kind: daily_amounts(bills, kind, "cost") for kind in KINDS}
    per_kind = {kind: amounts for kind, amounts in per_kind.items() if amounts}
    if not per_kind:
        return []
    first = {kind: min(amounts) for kind, amounts in per_kind.items()}
    last = max(max(amounts) for amounts in per_kind.values())
    year, month = last.year, last.month
    result = []
    for _ in range(months):
        days = [date(year, month, day) for day in range(1, calendar.monthrange(year, month)[1] + 1)]
        entry = {"month": f"{year}-{month:02d}", "partial": False, "costs": {}}
        for kind, amounts in per_kind.items():
            covered = [amounts[day] for day in days if day in amounts]
            if covered:
                entry["costs"][kind] = float(sum(covered))
            entry["partial"] |= first[kind] <= days[-1] and len(covered) < len(days)
        result.append(entry)
        year, month = (year, month - 1) if month > 1 else (year - 1, 12)
    result.reverse()
    while result and not result[0]["costs"]:
        result.pop(0)
    return result


def amount_field(bill):
    """Gas is compared by energy where the bill has it."""
    return "energy" if bill["kind"] == "gas" and bill["energy"] is not None else "consumption"


def year_change(bills, bill):
    """Use against the same days a year earlier, in percent; None without them."""
    field = amount_field(bill)
    amounts = daily_amounts(bills, bill["kind"], field)
    first = date.fromisoformat(bill["first_reading"])
    days = [first + timedelta(days=index) for index in range(days_of(bill))]
    earlier = [day.replace(year=day.year - 1, day=28 if (day.month, day.day) == (2, 29) else day.day)
               for day in days]
    if not all(day in amounts for day in earlier):
        return None
    before = sum(amounts[day] for day in earlier)
    return float((Decimal(bill[field]) / before - 1) * 100) if before else None


def gaps(bills):
    """Days that no bill covers between two bills of one kind."""
    result = []
    ordered = sorted(bills, key=sort_key)
    for before, after in zip(ordered, ordered[1:], strict=False):
        if before["kind"] != after["kind"]:
            continue
        days = (date.fromisoformat(after["first_reading"]) - date.fromisoformat(before["last_reading"])).days
        if days > 0:
            result.append({"kind": before["kind"], "from": before["last_reading"],
                           "to": after["first_reading"], "days": days})
    return result


def changes(existing, incoming):
    """What an import would add or update, for the preview."""
    stored = {(b["kind"], b["first_reading"], b["last_reading"]): b for b in existing}
    result = []
    for bill in incoming:
        old = stored.get((bill["kind"], bill["first_reading"], bill["last_reading"]))
        if old is None or old | {"id": None} != bill | {"id": None}:
            result.append({"action": "add" if old is None else "update", "kind": bill["kind"],
                           "first_reading": bill["first_reading"], "last_reading": bill["last_reading"],
                           "cost": bill["cost"]})
    return result


def export_csv(bills):
    """The bills in the file format the import reads, readable by Turkish Excel."""
    out = StringIO()
    writer = csv.writer(out, delimiter=";", lineterminator="\r\n")
    writer.writerow(CSV_COLUMNS)

    def comma(value):
        return "" if value is None else value.replace(".", ",")

    def turkish(day):
        return date.fromisoformat(day).strftime("%d.%m.%Y")

    for bill in sorted(bills, key=sort_key):
        only_energy = bill["consumption"] is None
        unit = "kWh" if only_energy or bill["kind"] == "electricity" else "m3"
        writer.writerow([_EXPORT_NAMES[bill["kind"]], turkish(bill["first_reading"]),
                         turkish(bill["last_reading"]),
                         comma(bill["energy"] if only_energy else bill["consumption"]), unit,
                         comma(bill["cost"]), comma(bill["energy"])])
    return "\ufeff" + out.getvalue()
