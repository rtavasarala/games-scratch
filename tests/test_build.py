import shutil
import tempfile
import unittest
from pathlib import Path

from scripts.build import ROOT, build


class BuildTest(unittest.TestCase):
    def test_published_routes_and_assets(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in ("public", "assets"):
                shutil.copytree(ROOT / name, root / name)
            version = build(root)
            dist = root / "dist"
            page = (dist / "index.html").read_text()
            for path in ("src/main.js", "styles.css"):
                self.assertIn(f'"/{version}/{path}"', page)
                self.assertTrue((dist / version / path).is_file())
            for path in (root / "assets").iterdir():
                self.assertEqual(path.read_bytes(), (dist / "assets" / path.name).read_bytes())
            for slug in ("noodleball", "peel-job", "crankyard"):
                self.assertIn("/?game=" + slug, (dist / slug / "index.html").read_text())
                self.assertTrue((dist / version / "games" / slug / "index.html").is_file())
            self.assertEqual(version, build(root))
            (root / "public/src/features/games.js").write_text("// changed")
            self.assertNotEqual(version, build(root))
