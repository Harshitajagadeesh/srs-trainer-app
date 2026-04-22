"""
SRS Trainer - Platform SDK Usage Example
=========================================
Prerequisites:
  1. Backend running:  cd backend && uvicorn main:app --reload
  2. SDK generated:    generate_sdk.bat
  3. SDK installed:    pip install -e srs_sdk

This script demonstrates all API operations via the generated SDK.
"""

from srs_sdk.api.words_api import WordsApi
from srs_sdk import ApiClient, Configuration

# ---------------------------------------------------------------------------
# Configure client to point at the local backend
# ---------------------------------------------------------------------------
config = Configuration(host="http://localhost:8000")
client = ApiClient(configuration=config)
api    = WordsApi(client)


def separator(title):
    print(f"\n{'=' * 50}")
    print(f"  {title}")
    print('=' * 50)


# ---------------------------------------------------------------------------
# 1. Add new vocabulary words
# ---------------------------------------------------------------------------
separator("1. Adding words")

from srs_sdk.models.word_create import WordCreate

words_to_add = [
    WordCreate(word="Ephemeral",   definition="Lasting for a very short time",    language="English"),
    WordCreate(word="Ubiquitous",  definition="Present everywhere",                language="English"),
    WordCreate(word="Wanderlust",  definition="Strong desire to travel",           language="German"),
]

created_ids = []
for w in words_to_add:
    result = api.create_word_words_post(w)
    created_ids.append(result.id)
    print(f"  Added: [{result.id}] {result.word} ({result.language})")


# ---------------------------------------------------------------------------
# 2. Get words due for review
# ---------------------------------------------------------------------------
separator("2. Words due for review")

due = api.get_due_words_due_get()
print(f"  {len(due)} word(s) due today:")
for w in due:
    print(f"  - [{w.id}] {w.word}")


# ---------------------------------------------------------------------------
# 3. Submit reviews
# ---------------------------------------------------------------------------
separator("3. Submitting reviews")

from srs_sdk.models.review_create import ReviewCreate

if due:
    for word in due[:2]:  # review first two due words
        score = 5 if word.word == "Ephemeral" else 1
        review = api.review_word_words_word_id_review_post(word.id, ReviewCreate(score=score))
        print(f"  Reviewed '{word.word}' with score {score} → next review in {review.interval} day(s)")


# ---------------------------------------------------------------------------
# 4. View learning history
# ---------------------------------------------------------------------------
separator("4. Learning history")

history = api.get_history_words_history_get()
print(f"  Total words:    {history.total_words}")
print(f"  Total reviews:  {history.total_reviews}")
print(f"  Accuracy rate:  {history.accuracy_rate}%")
print(f"  Streak:         {history.current_streak} day(s)")

if history.difficult_words:
    print(f"  Difficult words: {[w.word for w in history.difficult_words]}")


# ---------------------------------------------------------------------------
# 5. Delete a word
# ---------------------------------------------------------------------------
separator("5. Deleting a word")

if created_ids:
    target_id = created_ids[-1]
    result = api.delete_word_words_word_id_delete(target_id)
    print(f"  Deleted word id={target_id}: {result}")


separator("Done")
print("  All SDK operations completed successfully.\n")
