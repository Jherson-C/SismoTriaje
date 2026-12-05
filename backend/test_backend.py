from fastapi.testclient import TestClient

from main import app

cliente = TestClient(app)


def test_salud():
    r = cliente.get("/salud")
    assert r.status_code == 200 and r.json() == {"ok": True}
