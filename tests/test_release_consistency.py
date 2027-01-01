"""Stable version metadata and release workflow checks."""
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ReleaseTests(unittest.TestCase):
    def test_metadata(self):
        manifest = json.loads((ROOT / "custom_components/fatura/manifest.json").read_text("utf-8"))
        version = manifest["version"]
        self.assertRegex(version, r"^[0-9]{4}\.(0[1-9]|[1-9][0-9]+)$")
        self.assertEqual(manifest["domain"], "fatura")
        self.assertEqual(json.loads((ROOT / "hacs.json").read_text("utf-8"))["homeassistant"], "2026.10.0")
        headings = re.findall(r"^## (.+)$", (ROOT / "CHANGELOG.md").read_text("utf-8"), re.M)
        self.assertEqual(next(h for h in headings if h not in ("Unreleased", "Yayımlanmamış")), version)

    def test_no_branch_writes_or_automatic_release(self):
        workflow = (ROOT / ".github/workflows/tests.yml").read_text("utf-8")
        self.assertNotIn("git push origin HEAD:refs/heads/", workflow)
        self.assertIn("github.event_name == 'workflow_dispatch'", workflow)
        self.assertIn("--notes-file", workflow)
        self.assertNotIn("--generate-notes", workflow)
