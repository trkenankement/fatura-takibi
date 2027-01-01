"""Bills, their daily split and the CSV file. No Home Assistant imports."""
import calendar
import csv
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from io import StringIO
import re
import unicodedata
from uuid import uuid4

# Consumption unit printed for each kind. Gas is billed by energy (kWh) and may
# also carry the metered volume (m³).
KINDS = {"electricity": "kWh", "gas": "m³", "water": "m³"}
CSV_COLUMNS = ("fatura_turu", "ilk_okuma_tarihi", "son_okuma_tarihi", "tuketim_miktari",
               "tuketim_birimi", "tuketim_bedeli_vergiler_dahil_tl", "dogalgaz_enerji_kwh")
CSV_SUBSCRIPTION = "abonelik"
CSV_COLUMNS_WITH_SUBSCRIPTION = (*CSV_COLUMNS, CSV_SUBSCRIPTION)
LEGACY_MODES = ("protect", "assign", "separate")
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


def parse_subscription(value):
    """An optional local label, not a required or externally verified account number.

    Keep leading zeroes and display case. Reject control characters, spreadsheet
    formula prefixes, and overlong labels rather than exporting executable cells.
    """
    if not isinstance(value, str):
        raise BillError("subscription", field="subscription")
    label = unicodedata.normalize("NFKC", value).strip()
    if any(unicodedata.category(char).startswith("C") for char in value):
        raise BillError("subscription", field="subscription")
    if label and not re.fullmatch(r"[\w][\w .\-/()]{0,79}", label):
        raise BillError("subscription", field="subscription")
    return label


def subscription_key(bill):
    """Empty/omitted means the original single subscription; compare case-insensitively."""
    return bill.get("subscription", "").casefold()


def bill_key(bill):
    return bill["kind"], subscription_key(bill), bill["first_reading"], bill["last_reading"]


def stream_key(bill):
    return bill["kind"], subscription_key(bill)


def period_key(bill):
    return bill["kind"], bill["first_reading"], bill["last_reading"]


def make_bill(data, today, *, row=None, stored=False, allow_legacy_zero=False):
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
        subscription = parse_subscription(data.get("subscription", ""))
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
        if not stored and cost == 0 and not allow_legacy_zero:
            raise BillError("zero_cost", field="cost")
    except BillError as err:
        err.row = row
        raise
    return {"id": data.get("id") or uuid4().hex, "kind": kind,
            "first_reading": first.isoformat(), "last_reading": last.isoformat(),
            "consumption": None if consumption is None else str(consumption),
            "energy": None if energy is None else str(energy), "cost": str(cost)} | (
                {"subscription": subscription} if subscription else {})


def sort_key(bill):
    return (*stream_key(bill), bill["first_reading"])


def load_bills(stored):
    """The bills of the stored file, or BillError if it is not what was written."""
    bills = stored.get("bills") if isinstance(stored, dict) else None
    if not isinstance(bills, list):
        raise BillError("csv")
    return check([make_bill(bill, None, stored=True) for bill in bills])


def check(bills):
    """Periods within one type and subscription cannot overlap."""
    if len(bills) > MAX_BILLS:
        raise BillError("full")
    if len({bill["id"] for bill in bills}) != len(bills):
        raise BillError("duplicate")
    ordered = sorted(bills, key=sort_key)
    for before, after in zip(ordered, ordered[1:], strict=False):
        if stream_key(before) == stream_key(after) and after["first_reading"] < before["last_reading"]:
            raise BillError("overlap", field="first_reading")
    return ordered


def plan_import(existing, incoming, *, legacy_mode="protect"):
    """Compute all additions/updates/reassignments atomically, retaining existing IDs.

    Explicitly labelled rows normally match on type, subscription and period.
    A legacy row with the exact same type and dates is never silently copied,
    assigned, or overwritten by an incoming named subscription. The caller
    must select assign or separate mode. Assignment refuses ambiguous matches
    before building the resulting ledger.
    """
    if legacy_mode not in LEGACY_MODES:
        raise BillError("subscription_mode", field="subscription")
    result = {bill_key(bill): bill for bill in existing}
    existing_keys = set(result)
    legacy = {period_key(bill): bill for bill in existing if not subscription_key(bill)}
    incoming_keys = set()
    candidates = {}
    blank_periods = set()
    for bill in incoming:
        key = bill_key(bill)
        if key in incoming_keys:
            raise BillError("duplicate")
        incoming_keys.add(key)
        period = period_key(bill)
        if not subscription_key(bill):
            blank_periods.add(period)
        elif period in legacy and key not in result:
            candidates.setdefault(period, []).append(key)

    if candidates and legacy_mode == "protect":
        raise BillError("subscription_match", field="subscription")
    assignments = {}
    if legacy_mode == "assign":
        # A row in the CSV that explicitly remains unassigned also prevents
        # moving that same legacy row. Never guess which contract it belongs to.
        if any(len(keys) != 1 or period in blank_periods for period, keys in candidates.items()):
            raise BillError("subscription_conflict", field="subscription")
        assignments = {keys[0]: legacy[period] for period, keys in candidates.items()}

    rows = []
    for bill in incoming:
        key = bill_key(bill)
        old = result.get(key)
        action = "update"
        if key in assignments:
            old = assignments[key]
            # Re-key the same bill, not a deletion followed by a new bill.
            result.pop(bill_key(old))
            action = "assign"
        elif old is None:
            action = "add"
        if Decimal(bill["cost"]) == 0:
            # Only the explicit migration may preserve an already stored zero
            # invoice. It must match the same dates and unchanged figures.
            # This is not a way to create new zero invoices or edit them to zero.
            same_amounts = old is not None and all(
                (old[field] is None and bill[field] is None) or
                (old[field] is not None and bill[field] is not None and Decimal(old[field]) == Decimal(bill[field]))
                for field in ("cost", "consumption", "energy"))
            if legacy_mode != "assign" or not same_amounts:
                raise BillError("zero_cost", field="cost")
        if action in ("add", "assign") or old | {"id": None} != bill | {"id": None}:
            row = {"action": action, "kind": bill["kind"],
                   "first_reading": bill["first_reading"], "last_reading": bill["last_reading"],
                   "cost": bill["cost"]}
            if bill.get("subscription"):
                row["subscription"] = bill["subscription"]
            if action == "assign":
                row["previous_cost"] = old["cost"]
            rows.append(row)
        result[key] = bill if old is None else bill | {"id": old["id"]}

    # A legacy CSV (no subscription column) still matches the default stream.
    # After a migration, protect a matching explicitly labelled record against
    # accidental re-import of an old, now-unlabelled backup.
    if legacy_mode != "separate":
        labelled_periods = {period_key(b) for b in existing if subscription_key(b)}
        if any(not subscription_key(b) and bill_key(b) not in existing_keys
               and period_key(b) in labelled_periods for b in incoming):
            raise BillError("subscription_match", field="subscription")

    added = sum(row["action"] == "add" for row in rows)
    updated = len(rows) - added
    return check(list(result.values())), added, updated, rows


def merge(existing, incoming, *, legacy_mode="protect"):
    """Add/update CSV bills without losing legacy IDs or mixing contracts."""
    return plan_import(existing, incoming, legacy_mode=legacy_mode)[:3]


def parse_csv(text, today, allow_legacy_zero=False):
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
    if sorted(named) not in (sorted(CSV_COLUMNS), sorted(CSV_COLUMNS_WITH_SUBSCRIPTION)):
        raise BillError("header", row=1)
    names = dict(zip(CSV_COLUMNS_WITH_SUBSCRIPTION, ("kind", "first_reading", "last_reading", "consumption",
                                                   "unit", "cost", "energy", "subscription"), strict=True))
    bills = []
    for line, fields in rows[1:]:
        if not any(field.strip() for field in fields):
            continue
        # An unquoted "1850,40" in a comma file would silently shift the columns.
        if len(fields) > len(header):
            raise BillError("columns", row=line)
        data = {names[name]: value if name == CSV_SUBSCRIPTION else value.strip()
                for name, value in zip(header, fields, strict=False) if name}
        bills.append(make_bill(data, today, row=line, allow_legacy_zero=allow_legacy_zero))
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
    """Unique calendar days, summing parallel subscriptions.

    An absent consumption unit on any overlapping bill makes the aggregate
    unknown that day rather than silently undercounting the other contracts.
    """
    amounts, missing = {}, set()
    for bill in bills:
        if bill["kind"] != kind:
            continue
        if bill[field] is None:
            first = date.fromisoformat(bill["first_reading"])
            missing.update(first + timedelta(days=index) for index in range(days_of(bill)))
            continue
        for day, amount in daily_shares(bill, field):
            amounts[day] = amounts.get(day, Decimal(0)) + amount
    return {day: amount for day, amount in amounts.items() if day not in missing}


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
    amounts = daily_amounts([other for other in bills if stream_key(other) == stream_key(bill)],
                            bill["kind"], field)
    first = date.fromisoformat(bill["first_reading"])
    days = [first + timedelta(days=index) for index in range(days_of(bill))]
    earlier = [day.replace(year=day.year - 1, day=28 if (day.month, day.day) == (2, 29) else day.day)
               for day in days]
    if not all(day in amounts for day in earlier):
        return None
    before = sum(amounts[day] for day in earlier)
    return float((Decimal(bill[field]) / before - 1) * 100) if before else None


def gaps(bills):
    """Gaps between bills of the same type and subscription only."""
    result = []
    ordered = sorted(bills, key=sort_key)
    for before, after in zip(ordered, ordered[1:], strict=False):
        if stream_key(before) != stream_key(after):
            continue
        days = (date.fromisoformat(after["first_reading"]) - date.fromisoformat(before["last_reading"])).days
        if days > 0:
            result.append({"kind": before["kind"], "from": before["last_reading"],
                           "to": after["first_reading"], "days": days} | (
                               {"subscription": before["subscription"]} if before.get("subscription") else {}))
    return result


def changes(existing, incoming, *, legacy_mode="protect"):
    """What an import would add, update or assign, for the preview."""
    return plan_import(existing, incoming, legacy_mode=legacy_mode)[3]


def export_csv(bills):
    """The bills in the file format the import reads, readable by Turkish Excel."""
    out = StringIO()
    writer = csv.writer(out, delimiter=";", lineterminator="\r\n")
    with_subscriptions = any(bill.get("subscription") for bill in bills)
    writer.writerow(CSV_COLUMNS_WITH_SUBSCRIPTION if with_subscriptions else CSV_COLUMNS)

    def comma(value):
        return "" if value is None else value.replace(".", ",")

    def turkish(day):
        return date.fromisoformat(day).strftime("%d.%m.%Y")

    for bill in sorted(bills, key=sort_key):
        only_energy = bill["consumption"] is None
        unit = "kWh" if only_energy or bill["kind"] == "electricity" else "m3"
        row = [_EXPORT_NAMES[bill["kind"]], turkish(bill["first_reading"]),
               turkish(bill["last_reading"]),
               comma(bill["energy"] if only_energy else bill["consumption"]), unit,
               comma(bill["cost"]), comma(bill["energy"])]
        if with_subscriptions:
            row.append(bill.get("subscription", ""))
        writer.writerow(row)
    return "\ufeff" + out.getvalue()
