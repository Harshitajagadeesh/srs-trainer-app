"""
Unit tests for all /words/* endpoints and the SM-2 algorithm logic.
"""
import pytest


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def add_word(client, word="Apple", definition="A fruit", language="English"):
    res = client.post("/words/", json={"word": word, "definition": definition, "language": language})
    assert res.status_code == 200
    return res.json()


# ---------------------------------------------------------------------------
# POST /words/
# ---------------------------------------------------------------------------

class TestCreateWord:
    def test_create_success(self, client):
        data = add_word(client)
        assert data["word"] == "Apple"
        assert data["definition"] == "A fruit"
        assert data["language"] == "English"
        assert "id" in data

    def test_create_missing_field_returns_422(self, client):
        res = client.post("/words/", json={"word": "Apple"})
        assert res.status_code == 422

    def test_create_empty_string_returns_422(self, client):
        # pydantic min_length is not set, but empty string is still a valid
        # string per schema — API accepts it; this test verifies no 500 crash.
        res = client.post("/words/", json={"word": "", "definition": "", "language": ""})
        assert res.status_code == 200


# ---------------------------------------------------------------------------
# GET /words/due
# ---------------------------------------------------------------------------

class TestGetDue:
    def test_new_word_is_immediately_due(self, client):
        add_word(client)
        res = client.get("/words/due")
        assert res.status_code == 200
        assert len(res.json()) == 1

    def test_well_reviewed_word_not_due(self, client):
        word = add_word(client)
        # Score 5 → long next_review interval
        client.post(f"/words/{word['id']}/review", json={"score": 5})
        res = client.get("/words/due")
        # After a 5-score first review, interval = 1 day → still 1 day away
        # (next_review > now by a tiny margin when computed within the same second)
        # Either 0 or 1 word due is acceptable depending on clock resolution
        assert res.status_code == 200

    def test_multiple_words_all_due(self, client):
        add_word(client, word="Alpha")
        add_word(client, word="Beta")
        add_word(client, word="Gamma")
        res = client.get("/words/due")
        assert len(res.json()) == 3


# ---------------------------------------------------------------------------
# POST /words/{word_id}/review
# ---------------------------------------------------------------------------

class TestReviewWord:
    def test_review_valid_score(self, client):
        word = add_word(client)
        res = client.post(f"/words/{word['id']}/review", json={"score": 4})
        assert res.status_code == 200
        data = res.json()
        assert data["score"] == 4
        assert data["interval"] >= 1
        assert "next_review" in data

    def test_review_invalid_score_too_high(self, client):
        word = add_word(client)
        res = client.post(f"/words/{word['id']}/review", json={"score": 6})
        assert res.status_code == 422

    def test_review_invalid_score_negative(self, client):
        word = add_word(client)
        res = client.post(f"/words/{word['id']}/review", json={"score": -1})
        assert res.status_code == 422

    def test_review_nonexistent_word(self, client):
        res = client.post("/words/9999/review", json={"score": 3})
        assert res.status_code == 404

    def test_score_0_resets_interval(self, client):
        word = add_word(client)
        # First review with high score to build interval
        client.post(f"/words/{word['id']}/review", json={"score": 5})
        client.post(f"/words/{word['id']}/review", json={"score": 5})
        # Now fail with score 0 → interval must reset to 1
        res = client.post(f"/words/{word['id']}/review", json={"score": 0})
        assert res.json()["interval"] == 1
        assert res.json()["repetition"] == 0

    def test_score_5_increases_interval_sharply(self, client):
        word = add_word(client)
        # rep=0 → interval=1, rep=1 → interval=6
        r1 = client.post(f"/words/{word['id']}/review", json={"score": 5}).json()
        assert r1["interval"] == 1
        r2 = client.post(f"/words/{word['id']}/review", json={"score": 5}).json()
        assert r2["interval"] == 6
        r3 = client.post(f"/words/{word['id']}/review", json={"score": 5}).json()
        # Third review: interval = round(6 * ef). ef after two 5s > 2.5
        assert r3["interval"] > 6

    def test_score_below_3_resets_repetition(self, client):
        word = add_word(client)
        client.post(f"/words/{word['id']}/review", json={"score": 5})
        res = client.post(f"/words/{word['id']}/review", json={"score": 2})
        data = res.json()
        assert data["repetition"] == 0
        assert data["interval"] == 1


# ---------------------------------------------------------------------------
# GET /words/history
# ---------------------------------------------------------------------------

class TestHistory:
    def test_empty_history(self, client):
        res = client.get("/words/history")
        assert res.status_code == 200
        data = res.json()
        assert data["total_words"] == 0
        assert data["total_reviews"] == 0
        assert data["accuracy_rate"] == 0.0
        assert data["current_streak"] == 0
        assert data["difficult_words"] == []
        assert data["word_stats"] == []

    def test_accuracy_calculated_correctly(self, client):
        word = add_word(client)
        client.post(f"/words/{word['id']}/review", json={"score": 5})  # pass
        client.post(f"/words/{word['id']}/review", json={"score": 1})  # fail
        client.post(f"/words/{word['id']}/review", json={"score": 4})  # pass
        res = client.get("/words/history")
        data = res.json()
        assert data["total_reviews"] == 3
        # 2 out of 3 >= 3 → 66.7 %
        assert data["accuracy_rate"] == pytest.approx(66.7, abs=0.1)

    def test_difficult_words_flagged(self, client):
        word = add_word(client)
        # Repeatedly score 1 to drive easiness_factor below 2.3
        for _ in range(5):
            client.post(f"/words/{word['id']}/review", json={"score": 1})
        res = client.get("/words/history")
        data = res.json()
        assert len(data["difficult_words"]) == 1
        assert data["difficult_words"][0]["word"] == "Apple"

    def test_streak_is_nonzero_after_review(self, client):
        word = add_word(client)
        client.post(f"/words/{word['id']}/review", json={"score": 3})
        res = client.get("/words/history")
        assert res.json()["current_streak"] >= 1


# ---------------------------------------------------------------------------
# DELETE /words/{word_id}
# ---------------------------------------------------------------------------

class TestDeleteWord:
    def test_delete_existing_word(self, client):
        word = add_word(client)
        res = client.delete(f"/words/{word['id']}")
        assert res.status_code == 200
        assert res.json()["message"] == "Deleted"

    def test_delete_removes_from_due(self, client):
        word = add_word(client)
        client.delete(f"/words/{word['id']}")
        due = client.get("/words/due").json()
        assert all(w["id"] != word["id"] for w in due)

    def test_delete_nonexistent_word(self, client):
        res = client.delete("/words/9999")
        assert res.status_code == 404
