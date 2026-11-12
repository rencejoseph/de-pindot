import pytest
from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


@pytest.mark.parametrize("language", ["en", "fil"])
def test_word_list_is_served(language):
    response = client.get(f"/api/words/{language}")

    assert response.status_code == 200
    body = response.json()
    assert body["language"] == language
    assert isinstance(body["version"], int)
    assert len(body["words"]) > 0
    assert response.headers["cache-control"] == "no-cache"


@pytest.mark.parametrize("language", ["en", "fil"])
def test_word_list_has_no_duplicates_or_blanks(language):
    words = client.get(f"/api/words/{language}").json()["words"]

    assert len(words) == len(set(words)), "duplicate words"
    assert all(word.strip() == word and word for word in words), "blank or padded words"
    assert all(" " not in word for word in words), "words must not contain spaces"


@pytest.mark.parametrize("language", ["en", "fil"])
def test_every_word_is_letters_or_hyphenated_letters(language):
    # The app drops entries that aren't letters (any alphabet, including ñ)
    # joined by single hyphens, so catch them here instead.
    words = client.get(f"/api/words/{language}").json()["words"]

    bad = [word for word in words if not all(part.isalpha() for part in word.split("-"))]
    assert bad == []


def test_unknown_language_returns_404():
    response = client.get("/api/words/xx")

    assert response.status_code == 404


def test_security_headers_are_set():
    response = client.get("/api/words/en")

    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert "default-src 'none'" in response.headers["content-security-policy"]


def test_cors_rejects_unknown_origins():
    response = client.get("/api/words/en", headers={"Origin": "https://evil.example"})

    assert "access-control-allow-origin" not in response.headers
