"""Build a static arcade with a versioned shell and stable artwork URLs."""

from hashlib import sha256
from pathlib import Path
from shutil import copytree, rmtree

ROOT = Path(__file__).resolve().parents[1]


def build(root=ROOT):
    public = root / "public"
    output = root / "dist"
    digest = sha256()
    for path in sorted(public.rglob("*")):
        if path.is_file():
            digest.update(path.relative_to(public).as_posix().encode() + b"\0")
            digest.update(sha256(path.read_bytes()).digest())

    if output.exists():
        rmtree(output)
    copytree(root / "assets", output / "assets")
    version = "assets/" + digest.hexdigest()[:20]
    copytree(public, output / version)
    (output / "favicon.ico").write_bytes((public / "favicon.ico").read_bytes())
    page = (public / "index.html").read_text()
    (output / "index.html").write_text(page.replace('="./', f'="/{version}/'))

    for game in (public / "games").iterdir():
        if game.is_dir():
            legacy = output / game.name
            legacy.mkdir()
            url = "/?game=" + game.name
            (legacy / "index.html").write_text(
                f'<!doctype html><meta http-equiv="refresh" content="0;url={url}">'
                f'<a href="{url}">Play</a>'
            )
    return version


if __name__ == "__main__":
    print("Built dist with shell at", build())
