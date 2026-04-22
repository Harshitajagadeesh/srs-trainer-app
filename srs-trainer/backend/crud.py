from sqlalchemy.orm import Session
import models, schemas
from datetime import datetime, timedelta, date
from sm2 import calculate_sm2

def create_word(db: Session, word: schemas.WordCreate):
    db_word = models.Word(**word.dict())
    db.add(db_word)
    db.commit()
    db.refresh(db_word)
    return db_word

def get_due_words(db: Session):
    from datetime import datetime
    today = datetime.utcnow()

    words = db.query(models.Word).all()

    result = []

    for w in words:
        last_review = (
            db.query(models.Review)
            .filter(models.Review.word_id == w.id)
            .order_by(models.Review.id.desc())
            .first()
        )

        # attach next_review dynamically
        w.next_review = last_review.next_review if last_review else None

        # filter only due words
        if not last_review or last_review.next_review <= today:
            result.append(w)

    return result


def review_word(db: Session, word_id: int, score: int):
    word = db.query(models.Word).filter(models.Word.id == word_id).first()
    if not word:
        return None

    last_review = db.query(models.Review)\
        .filter(models.Review.word_id == word_id)\
        .order_by(models.Review.id.desc()).first()

    repetition = last_review.repetition if last_review else 0
    ef = last_review.easiness_factor if last_review else 2.5
    interval = last_review.interval if last_review else 1

    interval, ef, repetition, next_review = calculate_sm2(score, repetition, ef, interval)

    review = models.Review(
        word_id=word_id,
        score=score,
        interval=interval,
        easiness_factor=ef,
        repetition=repetition,
        next_review=next_review
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return review


def delete_word(db: Session, word_id: int):
    word = db.query(models.Word).filter(models.Word.id == word_id).first()
    if not word:
        return None
    db.delete(word)
    db.commit()
    return word


def get_history(db: Session):
    words = db.query(models.Word).all()

    word_stats = []
    difficult_words = []
    total_reviews_count = 0
    accurate_reviews_count = 0

    for w in words:
        reviews = (
            db.query(models.Review)
            .filter(models.Review.word_id == w.id)
            .order_by(models.Review.id.desc())
            .all()
        )

        total = len(reviews)
        accurate = sum(1 for r in reviews if r.score >= 3)
        last = reviews[0] if reviews else None

        total_reviews_count += total
        accurate_reviews_count += accurate

        stat = {
            "id": w.id,
            "word": w.word,
            "language": w.language,
            "total_reviews": total,
            "accuracy": round(accurate / total * 100, 1) if total > 0 else None,
            "last_score": last.score if last else None,
            "next_review": last.next_review if last else None,
            "easiness_factor": last.easiness_factor if last else None,
        }
        word_stats.append(stat)

        if last and last.easiness_factor is not None and last.easiness_factor < 2.3:
            difficult_words.append({"id": w.id, "word": w.word, "easiness_factor": last.easiness_factor})

    # Streak: consecutive days (back from today) with at least one review
    streak = 0
    check_date = datetime.utcnow().date()
    while True:
        day_start = datetime.combine(check_date, datetime.min.time())
        day_end = datetime.combine(check_date, datetime.max.time())
        count = (
            db.query(models.Review)
            .filter(models.Review.review_date >= day_start, models.Review.review_date <= day_end)
            .count()
        )
        if count > 0:
            streak += 1
            check_date -= timedelta(days=1)
        else:
            break

    accuracy_rate = (
        round(accurate_reviews_count / total_reviews_count * 100, 1)
        if total_reviews_count > 0 else 0.0
    )

    return {
        "total_words": len(words),
        "total_reviews": total_reviews_count,
        "accuracy_rate": accuracy_rate,
        "current_streak": streak,
        "difficult_words": difficult_words,
        "word_stats": word_stats,
    }