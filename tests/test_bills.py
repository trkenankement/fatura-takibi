"""Daily split and CSV of the bill book. All bills here are made up."""
from datetime import date, datetime, timezone
import importlib.util
from pathlib import Path
import unittest
from zoneinfo import ZoneInfo

SPEC = importlib.util.spec_from_file_location(
    "fatura_bills", Path(__file__).resolve().parents[1] / "custom_components/fatura/bills.py")
bills = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(bills)

TODAY = date(2026, 6, 1)
TZ = ZoneInfo("Europe/Istanbul")
HEADER = ";".join(bills.CSV_COLUMNS)
GAS = {"kind": "gas", "first_reading": "2026-01-22", "last_reading": "2026-02-11",
       "consumption": "20", "energy": "200", "cost": "300"}


def make(**changes):
    return bills.make_bill(GAS | changes, TODAY)


class BillTests(unittest.TestCase):
    def test_half_even_micro_shares_match_frontend_calendar_split(self):
        # Identical fixture in frontend-overview.html: ties go down to an
        # even 4 micro units for cost, and up to an even 6 for consumption.
        from decimal import Decimal
        bill = bills.make_bill({"kind": "water", "first_reading": "2026-12-31",
                                "last_reading": "2027-01-02", "cost": "0.000009",
                                "consumption": "0.000011"}, date(2027, 1, 10))
        self.assertEqual(list(bills.daily_shares(bill, "cost")),
                         [(date(2026, 12, 31), Decimal("0.000004")),
                          (date(2027, 1, 1), Decimal("0.000005"))])
        self.assertEqual(list(bills.daily_shares(bill, "consumption")),
                         [(date(2026, 12, 31), Decimal("0.000006")),
                          (date(2027, 1, 1), Decimal("0.000005"))])

    def test_bill_is_split_by_day_across_months(self):
        shares = list(bills.daily_shares(make(), "cost"))
        self.assertEqual((len(shares), shares[0][0], shares[-1][0]), (20, date(2026, 1, 22), date(2026, 2, 10)))
        self.assertEqual(sum(v for d, v in shares if d.month == 1), 150)
        self.assertEqual(sum(v for d, v in shares if d.month == 2), 150)

    def test_rounding_never_loses_an_amount(self):
        bill = make(first_reading="2026-01-01", last_reading="2026-01-08", cost="100")
        self.assertEqual(sum(v for _, v in bills.daily_shares(bill, "cost")), 100)

    def test_series_is_one_point_per_local_day_with_gaps_left_empty(self):
        second = make(first_reading="2026-03-01", last_reading="2026-03-03", cost="10")
        points = bills.daily_series([make(), second], "gas_cost", TZ)
        self.assertEqual(len(points), 1 + 20 + 2)
        self.assertEqual(points[0]["start"], datetime(2026, 1, 20, 21, tzinfo=timezone.utc))
        self.assertEqual((points[0]["sum"], points[1]["state"], points[-1]["sum"]), (0, 15, 310))
        self.assertEqual(bills.daily_series([make()], "water_cost", TZ), [])

    def test_shared_reading_day_is_fine_but_overlap_is_refused(self):
        bills.check([make(), make(first_reading="2026-02-11", last_reading="2026-03-11")])
        with self.assertRaises(bills.BillError) as error:
            bills.check([make(), make(first_reading="2026-02-10", last_reading="2026-03-11")])
        self.assertEqual(error.exception.code, "overlap")

    def test_numbers(self):
        for text in ("1850,40", "1850.40", "1.850,40"):
            self.assertEqual(str(bills.parse_number(text, "cost")), "1850.40")
        with self.assertRaises(bills.BillError) as error:
            bills.parse_number("1.850", "cost")
        self.assertEqual(error.exception.code, "ambiguous")

    def test_refused_bills(self):
        for changes, code in (({"last_reading": "2026-01-22"}, "period"),
                              ({"last_reading": "2026-07-01"}, "period"),
                              ({"first_reading": "x"}, "date"),
                              ({"kind": "internet"}, "kind"),
                              ({"consumption": "", "energy": ""}, "number")):
            with self.subTest(changes=changes), self.assertRaises(bills.BillError) as error:
                make(**changes)
            self.assertEqual(error.exception.code, code)

    def test_zero_cost_is_refused_in_form_and_csv(self):
        for kind, unit, consumption, energy in (
                ("gas", "m3", "0", "0"),
                ("gas", "m3", "1", "11"),
                ("gas", "kWh", "11", ""),
                ("electricity", "kWh", "10", ""),
                ("water", "m3", "0", "")):
            for cost in ("0", "0,00", "0.000000"):
                with self.subTest(kind=kind, unit=unit, cost=cost):
                    with self.assertRaises(bills.BillError) as error:
                        make(kind=kind, unit=unit, consumption=consumption, energy=energy, cost=cost)
                    self.assertEqual((error.exception.code, error.exception.field), ("zero_cost", "cost"))
                    row = f"{kind};2026-01-22;2026-02-11;{consumption};{unit};{cost};{energy}"
                    with self.assertRaises(bills.BillError) as error:
                        bills.parse_csv(f"{HEADER}\n{row}\n", TODAY)
                    self.assertEqual((error.exception.code, error.exception.row), ("zero_cost", 2))
        self.assertEqual(make(consumption="0", energy="0", cost="0,01")["cost"], "0.01")

    def test_legacy_zero_cost_can_still_be_loaded(self):
        old = make() | {"consumption": "0", "energy": "0", "cost": "0"}
        self.assertEqual(bills.load_bills({"bills": [old]}), [old])

    def test_csv_and_reimport(self):
        text = (f"\ufeff{HEADER}\n"
                "Doğalgaz;22.01.2026;11.02.2026;20;m3;300,00;200\n"
                "Elektrik;2026-01-05;2026-02-04;150,5;kWh;450,75;\n")
        parsed = bills.parse_csv(text, TODAY)
        self.assertEqual([(b["kind"], b["consumption"], b["energy"], b["cost"]) for b in parsed],
                         [("gas", "20", "200", "300.00"), ("electricity", "150.5", None, "450.75")])
        stored, added, updated = bills.merge([], parsed)
        self.assertEqual((added, updated), (2, 0))
        again, added, updated = bills.merge(stored, bills.parse_csv(text.replace("300,00", "310,00"), TODAY))
        self.assertEqual((len(again), added, updated), (2, 0, 1))
        self.assertEqual({b["id"] for b in again}, {b["id"] for b in stored})

    def test_csv_errors_name_the_row(self):
        with self.assertRaises(bills.BillError) as error:
            bills.parse_csv(f"{HEADER}\nSu;01.01.2026;01.02.2026;bozuk;m3;90;\n", TODAY)
        self.assertEqual((error.exception.row, error.exception.field), (2, "consumption"))
        with self.assertRaises(bills.BillError):
            bills.parse_csv("a;b\n1;2\n", TODAY)

    def test_example_file_imports(self):
        path = Path(__file__).resolve().parents[1] / "examples/fatura-ornek.csv"
        stored, added, _ = bills.merge([], bills.parse_csv(path.read_text(encoding="utf-8"), TODAY))
        self.assertEqual((len(stored), added), (9, 9))

    def test_shown_figures(self):
        shown = bills.describe(make())
        self.assertEqual((shown["days"], shown["unit"], shown["daily_amount"], shown["unit_price"]),
                         (20, "kWh", 10, 1.5))


if __name__ == "__main__":
    unittest.main()


class StrictInputTests(unittest.TestCase):
    def refused(self, code, call):
        with self.assertRaises(bills.BillError) as raised:
            call()
        self.assertEqual(raised.exception.code, code)

    def test_a_typed_thousands_dot_is_never_guessed(self):
        for field in ("cost", "consumption", "energy"):
            self.refused("ambiguous", lambda: make(**{field: "1.200"}))

    def test_stored_bills_load_as_written(self):
        bill = make(cost="1,234", consumption="5,125")
        self.assertEqual(bills.load_bills({"bills": [bill]}), [bill])

    def test_damaged_storage_is_refused(self):
        bill = make()
        for stored in (None, [], {}, {"bills": ""}, {"bills": {}}, {"bills": [1]},
                       {"bills": [bill | {"id": 5}]}):
            with self.assertRaises(bills.BillError):
                bills.load_bills(stored)
        twin = bill | {"first_reading": "2026-03-01", "last_reading": "2026-03-05"}
        self.refused("duplicate", lambda: bills.load_bills({"bills": [bill, twin]}))

    def test_a_file_that_would_be_misread_is_refused(self):
        row = "su;2026-01-01;2026-01-31;9;m3;50;"
        comma = ",".join(bills.CSV_COLUMNS) + "\nsu,2026-01-01,2026-01-31,9,m3,1850,40,\n"
        self.refused("columns", lambda: bills.parse_csv(comma, TODAY))
        self.refused("energy", lambda: bills.parse_csv(f"{HEADER}\n{row}7\n", TODAY))
        self.refused("conflict", lambda: make(unit="kWh", consumption="10", energy="100"))
        self.refused("header", lambda: bills.parse_csv(f"{HEADER};fatura_turu\n{row};su\n", TODAY))
        self.refused("csv", lambda: bills.parse_csv(f"{HEADER}\n{'a' * 150000}\n", TODAY))
        self.refused("csv", lambda: bills.parse_csv("\ufeff", TODAY))
        self.refused("csv", lambda: bills.parse_csv(f'{HEADER}\n"Su;01.01.2026', TODAY))

    def test_half_hour_time_zones_stay_on_the_right_day(self):
        points = bills.daily_series([make()], "gas_cost", ZoneInfo("Asia/Kolkata"))
        self.assertEqual({p["start"].minute for p in points}, {0})
        local = points[1]["start"].astimezone(ZoneInfo("Asia/Kolkata"))
        self.assertEqual((local.date(), local.hour), (date(2026, 1, 22), 0))


class OverviewTests(unittest.TestCase):
    def bill(self, first, last, cost="100", kind="su", consumption="10", **extra):
        return bills.make_bill({"kind": kind, "first_reading": first, "last_reading": last,
                                "consumption": consumption, "cost": cost, **extra}, date(2027, 1, 1))

    def test_months_add_up_to_the_bills_and_mark_partial_ones(self):
        stored = [self.bill("2026-01-16", "2026-03-11", cost="540")]
        months = bills.monthly_costs(stored)
        self.assertEqual([m["month"] for m in months], ["2026-01", "2026-02", "2026-03"])
        self.assertEqual([m["partial"] for m in months], [True, False, True])
        self.assertAlmostEqual(sum(m["costs"]["water"] for m in months), 540)
        self.assertAlmostEqual(months[1]["costs"]["water"], 280)

    def test_a_kind_that_starts_later_does_not_mark_earlier_months(self):
        stored = [self.bill("2026-01-01", "2026-05-01", consumption="12"),
                  self.bill("2026-03-01", "2026-04-01", kind="elektrik")]
        months = bills.monthly_costs(stored)
        self.assertEqual([m["partial"] for m in months], [False, False, False, True])

    def test_only_the_last_twelve_months_and_empty_ones_stay_in_place(self):
        stored = [self.bill("2024-01-01", "2024-02-01"), self.bill("2026-01-01", "2026-02-01"),
                  self.bill("2026-04-01", "2026-05-01")]
        months = bills.monthly_costs(stored)
        self.assertEqual((months[0]["month"], months[-1]["month"]), ("2026-01", "2026-04"))
        self.assertEqual(months[1]["costs"], {})
        self.assertEqual(bills.monthly_costs([]), [])

    def test_a_year_on_year_change_needs_every_day_of_last_year(self):
        before = self.bill("2025-01-01", "2025-02-01", consumption="31")
        now = self.bill("2026-01-01", "2026-02-01", consumption="62")
        self.assertAlmostEqual(bills.year_change([before, now], now), 100.0)
        self.assertIsNone(bills.year_change([now], now))
        short = self.bill("2025-01-02", "2025-02-01")
        self.assertIsNone(bills.year_change([short, now], now))

    def test_uncovered_days_between_bills_are_reported(self):
        stored = [self.bill("2026-01-01", "2026-02-01"), self.bill("2026-02-13", "2026-03-01"),
                  self.bill("2026-03-01", "2026-04-01")]
        self.assertEqual(bills.gaps(stored), [{"kind": "water", "from": "2026-02-01", "to": "2026-02-13",
                                               "days": 12}])

    def test_an_export_imports_as_the_same_bills(self):
        stored = [self.bill("2026-01-01", "2026-02-01", cost="1850,40", consumption="1,234"),
                  self.bill("2026-01-01", "2026-02-01", kind="gaz", consumption="72", energy="785,5"),
                  self.bill("2026-02-01", "2026-03-01", kind="gaz", consumption="", energy="1200", unit="m3"),
                  self.bill("2026-01-01", "2026-02-01", kind="elektrik", consumption="150,000001")]
        text = bills.export_csv(stored)
        self.assertTrue(text.startswith("\ufefffatura_turu;"))
        again = bills.parse_csv(text, date(2027, 1, 1))
        self.assertEqual(bills.merge(stored, again)[1:], (0, 0))
        self.assertEqual(bills.changes(stored, again), [])
        fresh = bills.merge([], again)[0]
        self.assertEqual([b | {"id": 0} for b in fresh], [b | {"id": 0} for b in bills.check(stored)])

    def test_import_preview_names_what_changes(self):
        stored = [self.bill("2026-01-01", "2026-02-01")]
        incoming = [self.bill("2026-01-01", "2026-02-01", cost="120"), self.bill("2026-02-01", "2026-03-01")]
        self.assertEqual([c["action"] for c in bills.changes(stored, incoming)], ["update", "add"])

    def test_a_skipped_day_keeps_one_point_per_instant(self):
        stored = [self.bill("2011-12-20", "2012-01-10", consumption="21")]
        points = bills.daily_series(stored, "water_m3", ZoneInfo("Pacific/Apia"))
        starts = [p["start"] for p in points]
        self.assertEqual(starts, sorted(set(starts)))
        self.assertAlmostEqual(sum(p["state"] for p in points), 21)
