from pydantic import BaseModel, Field
from datetime import datetime

class WordCreate(BaseModel):
    word: str
    definition: str
    language: str

class WordOut(BaseModel):
    id: int
    word: str
    definition: str
    language: str
    created_at: datetime
    next_review: datetime | None = None

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    score: int = Field(ge=0, le=5)

class ReviewOut(BaseModel):
    id: int
    word_id: int
    score: int
    interval: int
    easiness_factor: float
    repetition: int
    next_review: datetime

    class Config:
        from_attributes = True