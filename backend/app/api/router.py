from fastapi import APIRouter
from app.api.endpoints import hcp, interactions, chat, followup, users, products

api_router = APIRouter()
api_router.include_router(hcp.router, tags=["hcp"])
api_router.include_router(interactions.router, tags=["interactions"])
api_router.include_router(chat.router, tags=["chat"])
api_router.include_router(followup.router, tags=["followup"])
api_router.include_router(users.router, tags=["users"])
api_router.include_router(products.router, tags=["products"])
