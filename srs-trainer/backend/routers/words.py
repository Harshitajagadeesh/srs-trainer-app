from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import crud, schemas
from database import get_db

router = APIRouter()

@router.post("/", response_model=schemas.WordOut)
def create_word(word: schemas.WordCreate, db: Session = Depends(get_db)):
    return crud.create_word(db, word)


@router.get("/due")
def get_due(db: Session = Depends(get_db)):
    return crud.get_due_words(db)


@router.post("/{word_id}/review")
def review(word_id: int, review: schemas.ReviewCreate, db: Session = Depends(get_db)):
    result = crud.review_word(db, word_id, review.score)
    if not result:
        raise HTTPException(status_code=404, detail="Word not found")
    return result


@router.get("/history")
def get_history(db: Session = Depends(get_db)):
    return crud.get_history(db)


@router.delete("/{word_id}")
def delete(word_id: int, db: Session = Depends(get_db)):
    result = crud.delete_word(db, word_id)
    if not result:
        raise HTTPException(status_code=404, detail="Word not found")
    return {"message": "Deleted"}