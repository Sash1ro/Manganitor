from datetime import datetime, timedelta, timezone
from uuid import uuid4

import jwt
import pytest
from fastapi.testclient import TestClient

from config import JWT_ALGORITHM, JWT_SECRET


def _bearer(payload: dict) -> dict:
    return {"Authorization": f"Bearer {jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)}"}


def test_expired_token_is_rejected(client: TestClient, auth_headers: dict):
    user_id = client.get("/api/user/me", headers=auth_headers).json()["id"]
    now = datetime.now(timezone.utc)

    # Le meme token non expire marche : c'est bien l'expiration qui est refusee
    valid = _bearer({"sub": user_id, "exp": now + timedelta(hours=1)})
    expired = _bearer({"sub": user_id, "exp": now - timedelta(hours=1)})
    assert client.get("/api/user/me", headers=valid).status_code == 200
    assert client.get("/api/user/me", headers=expired).status_code == 401


def test_token_of_unknown_user_is_rejected(client: TestClient):
    exp = datetime.now(timezone.utc) + timedelta(hours=1)
    headers = _bearer({"sub": str(uuid4()), "exp": exp})
    assert client.get("/api/user/me", headers=headers).status_code == 401


def test_login_unknown_email_returns_401(client: TestClient):
    res = client.post(
        "/api/user/login", json={"email": "nobody@manganitor.test", "password": "Password1!"}
    )
    assert res.status_code == 401


@pytest.mark.xfail(strict=True, reason="Bug connu : l'inscription accepte un email vide ou invalide")
@pytest.mark.parametrize("email", ["", "pas-un-email"])
def test_register_rejects_invalid_email(client: TestClient, email: str):
    res = client.post("/api/user/register", json={"email": email, "password": "Password1!"})
    assert res.status_code == 422


@pytest.mark.parametrize("volume", ["0", "-1", "abc"])
def test_contribution_rejects_invalid_volume(
    client: TestClient, auth_headers: dict, isolated_environment: dict, make_jpeg_bytes, volume: str
):
    res = client.post(
        "/api/contributions",
        data={"universe_name": "Berserk", "universe_volume": volume},
        files={"image": ("berserk.jpg", make_jpeg_bytes(), "image/jpeg")},
        headers=auth_headers,
    )
    assert res.status_code == 422
    assert list(isolated_environment["pending_dir"].iterdir()) == []


def test_contribution_requires_login(client: TestClient, make_jpeg_bytes):
    res = client.post(
        "/api/contributions",
        data={"universe_name": "Berserk", "universe_volume": "1"},
        files={"image": ("berserk.jpg", make_jpeg_bytes(), "image/jpeg")},
    )
    assert res.status_code in (401, 403)


def test_clear_history_keeps_other_users_entries(
    client: TestClient, auth_headers: dict, second_auth_headers: dict, make_jpeg_bytes
):
    for headers in (auth_headers, second_auth_headers):
        res = client.post(
            "/api/contributions",
            data={"universe_name": "Berserk", "universe_volume": "1"},
            files={"image": ("berserk.jpg", make_jpeg_bytes(), "image/jpeg")},
            headers=headers,
        )
        assert res.status_code == 201

    client.delete("/api/user/history", headers=auth_headers)

    assert client.get("/api/user/history", headers=auth_headers).json() == []
    assert len(client.get("/api/user/history", headers=second_auth_headers).json()) == 1
