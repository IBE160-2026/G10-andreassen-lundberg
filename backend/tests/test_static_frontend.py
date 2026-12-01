"""Demo med én kommando: backend serverer ferdigbygd frontend når den finnes."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from vaktmatch.config import DEFAULT_STATIC_DIR, Settings
from vaktmatch.main import create_app


@pytest.fixture
def static_dir(tmp_path: Path) -> Path:
    dist = tmp_path / "dist"
    (dist / "assets").mkdir(parents=True)
    (dist / "index.html").write_text('<div id="root"></div>', encoding="utf-8")
    (dist / "favicon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>', encoding="utf-8")
    (dist / "assets" / "app.js").write_text("console.log('vaktmatch')", encoding="utf-8")
    return dist


def make_client(data_dir: Path, static_dir: Path | None) -> TestClient:
    settings = Settings(data_dir=data_dir, static_dir=static_dir, _env_file=None)
    return TestClient(create_app(settings))


def test_built_frontend_is_served_at_root(data_dir, static_dir):
    client = make_client(data_dir, static_dir)

    page = client.get("/")
    assert page.status_code == 200
    assert page.headers["content-type"].startswith("text/html")
    assert '<div id="root">' in page.text

    asset = client.get("/assets/app.js")
    assert asset.status_code == 200
    assert "vaktmatch" in asset.text

    favicon = client.get("/favicon.svg")
    assert favicon.status_code == 200
    assert favicon.headers["content-type"] == "image/svg+xml"


def test_api_routes_take_precedence_over_static_files(data_dir, static_dir):
    (static_dir / "api").mkdir()
    (static_dir / "api" / "health").write_text("ikke API", encoding="utf-8")
    client = make_client(data_dir, static_dir)

    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/json")


def test_unknown_api_path_is_not_answered_with_the_frontend(data_dir, static_dir):
    (static_dir / "api").mkdir()
    (static_dir / "api" / "finnes-ikke").write_text("ikke API", encoding="utf-8")
    response = make_client(data_dir, static_dir).get("/api/finnes-ikke")
    assert response.status_code == 404


def test_static_frontend_preserves_api_redirects_and_allowed_methods(data_dir, static_dir):
    client = make_client(data_dir, static_dir)

    redirect = client.get("/api/health/", follow_redirects=False)
    assert redirect.status_code == 307
    assert redirect.headers["location"].endswith("/api/health")

    invalid_method = client.post("/api/health")
    assert invalid_method.status_code == 405
    assert invalid_method.headers["allow"] == "GET"


@pytest.mark.parametrize("kind", ["missing", "without-index", "disabled"])
def test_no_static_mount_without_a_built_frontend(data_dir, tmp_path, kind):
    empty = tmp_path / "tom-dist"
    if kind == "without-index":
        empty.mkdir()
    static = None if kind == "disabled" else empty
    client = make_client(data_dir, static)

    assert client.get("/").status_code == 404
    assert client.get("/api/health").status_code == 200


def test_static_dir_defaults_to_frontend_dist_and_relative_paths_anchor_to_backend(monkeypatch):
    monkeypatch.delenv("VAKTMATCH_STATIC_DIR", raising=False)
    assert Settings(_env_file=None).static_dir == DEFAULT_STATIC_DIR
    monkeypatch.setenv("VAKTMATCH_STATIC_DIR", "../frontend/dist")
    assert Settings(_env_file=None).static_dir == DEFAULT_STATIC_DIR.resolve()
