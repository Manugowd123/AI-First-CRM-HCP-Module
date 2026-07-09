from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services import crud
from app.schemas.all_schemas import HCPResponse, HCPCreate

router = APIRouter()

@router.get("/hcp", response_model=list[HCPResponse])
def get_hcps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    hcps = crud.get_hcps(db, skip=skip, limit=limit)
    return hcps

# Helper to create HCP just in case
@router.post("/hcp", response_model=HCPResponse)
def create_hcp(hcp: HCPCreate, db: Session = Depends(get_db)):
    db_hcp = crud.create_hcp(db, hcp) # We'll add this to crud later if needed
    return db_hcp
