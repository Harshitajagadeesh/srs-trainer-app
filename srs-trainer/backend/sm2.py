from datetime import datetime, timedelta

def calculate_sm2(score, repetition, ef, interval):

    if score < 3:
        repetition = 0
        interval = 1
    else:
        if repetition == 0:
            interval = 1
        elif repetition == 1:
            interval = 6
        else:
            interval = round(interval * ef)
        repetition += 1

    ef = max(1.3, ef + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02)))

    next_review = datetime.utcnow() + timedelta(days=interval)

    return interval, round(ef, 2), repetition, next_review