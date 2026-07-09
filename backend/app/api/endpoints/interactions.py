from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services import crud
from app.schemas.all_schemas import InteractionCreate, InteractionUpdate, InteractionResponse

router = APIRouter()

@router.post("/interactions", response_model=InteractionResponse)
def create_interaction(interaction: InteractionCreate, db: Session = Depends(get_db)):
    return crud.create_interaction(db, interaction)

@router.get("/interactions", response_model=list[InteractionResponse])
def get_interactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_interactions(db, skip=skip, limit=limit)

@router.put("/interactions/{id}", response_model=InteractionResponse)
def update_interaction(id: int, interaction: InteractionUpdate, db: Session = Depends(get_db)):
    updated = crud.update_interaction(db, id, interaction)
    if not updated:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return updated

@router.get("/history/{hcp_id}", response_model=list[InteractionResponse])
def get_history(hcp_id: int, db: Session = Depends(get_db)):
    return crud.get_interactions_by_hcp(db, hcp_id)
