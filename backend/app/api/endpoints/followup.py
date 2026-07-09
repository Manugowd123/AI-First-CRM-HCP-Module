from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services import crud
from app.schemas.all_schemas import FollowupCreate, FollowupResponse

router = APIRouter()

@router.post("/followup", response_model=FollowupResponse)
def create_followup(followup: FollowupCreate, db: Session = Depends(get_db)):
    return crud.create_followup(db, followup)
