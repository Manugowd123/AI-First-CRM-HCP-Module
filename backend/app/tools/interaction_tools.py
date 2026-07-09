from langchain_core.tools import tool
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date
from app.database.session import SessionLocal
from app.services import crud
from app.schemas.all_schemas import InteractionCreate, InteractionUpdate, FollowupCreate
from app.models.all_models import Interaction, HCP, Product

def get_db_session():
    db = SessionLocal()
    try:
        return db
    finally:
        db.close()

# 1. Log Interaction
class LogInteractionInput(BaseModel):
    hcp_id: int = Field(description="ID of the Health Care Professional (Doctor)")
    interaction_date: str = Field(description="Date of the interaction (YYYY-MM-DD)")
    interaction_type: str = Field(description="Type of interaction (e.g., In-person, Virtual)")
    summary: str = Field(description="Summary of the meeting")
    sentiment: str = Field(description="Sentiment of the interaction (e.g., Positive, Neutral, Negative)")
    products_discussed: str = Field(description="Products discussed in the meeting")
    follow_up_date: Optional[str] = Field(description="Date for follow-up (YYYY-MM-DD)", default=None)
    action_items: str = Field(description="Action items from the meeting")

@tool("log_interaction", args_schema=LogInteractionInput)
def log_interaction(hcp_id: int, interaction_date: str, interaction_type: str, summary: str, sentiment: str, products_discussed: str, action_items: str, follow_up_date: Optional[str] = None) -> str:
    """Extracts information and logs a new interaction with a doctor into the database."""
    db = get_db_session()
    try:
        interaction_data = InteractionCreate(
            hcp_id=hcp_id,
            interaction_date=date.fromisoformat(interaction_date),
            interaction_type=interaction_type,
            summary=summary,
            sentiment=sentiment,
            products_discussed=products_discussed,
            action_items=action_items,
            follow_up_date=date.fromisoformat(follow_up_date) if follow_up_date else None
        )
        created = crud.create_interaction(db, interaction_data)
        return f"Successfully logged interaction ID {created.id} for HCP {hcp_id}."
    except Exception as e:
        return f"Error logging interaction: {str(e)}"

# 2. Edit Interaction
class EditInteractionInput(BaseModel):
    interaction_id: int = Field(description="ID of the interaction to edit")
    summary: Optional[str] = Field(description="Updated summary", default=None)
    sentiment: Optional[str] = Field(description="Updated sentiment", default=None)
    action_items: Optional[str] = Field(description="Updated action items", default=None)

@tool("edit_interaction", args_schema=EditInteractionInput)
def edit_interaction(interaction_id: int, summary: Optional[str] = None, sentiment: Optional[str] = None, action_items: Optional[str] = None) -> str:
    """Updates an existing interaction record."""
    db = get_db_session()
    try:
        update_data = {}
        if summary: update_data["summary"] = summary
        if sentiment: update_data["sentiment"] = sentiment
        if action_items: update_data["action_items"] = action_items
        
        interaction_update = InteractionUpdate(**update_data)
        updated = crud.update_interaction(db, interaction_id, interaction_update)
        if updated:
            return f"Successfully updated interaction ID {interaction_id}."
        return f"Interaction ID {interaction_id} not found."
    except Exception as e:
        return f"Error updating interaction: {str(e)}"

# 3. Search HCP
class SearchHCPInput(BaseModel):
    query: str = Field(description="Name or specialization of the doctor to search for")

@tool("search_hcp", args_schema=SearchHCPInput)
def search_hcp(query: str) -> str:
    """Searches for a doctor profile in the database based on name or specialization."""
    db = get_db_session()
    try:
        hcps = db.query(HCP).filter((HCP.doctor_name.ilike(f"%{query}%")) | (HCP.specialization.ilike(f"%{query}%"))).all()
        if not hcps:
            return f"No HCP found for query: {query}"
        results = [f"ID: {h.id}, Name: {h.doctor_name}, Specialization: {h.specialization}, City: {h.city}" for h in hcps]
        return "\n".join(results)
    except Exception as e:
        return f"Error searching HCP: {str(e)}"

# 4. Interaction History
class InteractionHistoryInput(BaseModel):
    hcp_id: int = Field(description="ID of the Health Care Professional")

@tool("interaction_history", args_schema=InteractionHistoryInput)
def interaction_history(hcp_id: int) -> str:
    """Retrieves previous meetings/interactions for a specific doctor."""
    db = get_db_session()
    try:
        interactions = crud.get_interactions_by_hcp(db, hcp_id)
        if not interactions:
            return f"No interaction history found for HCP ID {hcp_id}."
        results = [f"Date: {i.interaction_date}, Type: {i.interaction_type}, Summary: {i.summary}" for i in interactions]
        return "\n".join(results)
    except Exception as e:
        return f"Error fetching interaction history: {str(e)}"

# 5. Meeting Summary
@tool("meeting_summary", args_schema=InteractionHistoryInput)
def meeting_summary(hcp_id: int) -> str:
    """Generates an AI summary of all past meetings for a specific doctor based on DB records."""
    # The LangGraph agent will use this to fetch the raw summaries, and then use its own LLM context to summarize.
    # So this tool just returns a concatenated text of all summaries.
    db = get_db_session()
    try:
        interactions = crud.get_interactions_by_hcp(db, hcp_id)
        if not interactions:
            return "No previous meetings to summarize."
        text = "\n".join([f"On {i.interaction_date}, Summary: {i.summary}" for i in interactions])
        return f"Here are the past meetings:\n{text}\nPlease summarize this."
    except Exception as e:
        return f"Error fetching meetings for summary: {str(e)}"

# 6. Schedule Follow-up
class ScheduleFollowupInput(BaseModel):
    interaction_id: int = Field(description="ID of the interaction this follow-up is related to")
    follow_up_date: str = Field(description="Date for the follow-up (YYYY-MM-DD)")
    notes: str = Field(description="Notes for the follow-up")

@tool("schedule_followup", args_schema=ScheduleFollowupInput)
def schedule_followup(interaction_id: int, follow_up_date: str, notes: str) -> str:
    """Inserts a new follow-up appointment into the followups table."""
    db = get_db_session()
    try:
        followup_data = FollowupCreate(
            interaction_id=interaction_id,
            follow_up_date=date.fromisoformat(follow_up_date),
            status="Scheduled",
            notes=notes
        )
        created = crud.create_followup(db, followup_data)
        return f"Successfully scheduled follow-up ID {created.id} on {follow_up_date}."
    except Exception as e:
        return f"Error scheduling follow-up: {str(e)}"

# 7. Product Recommendation
class ProductRecommendationInput(BaseModel):
    hcp_id: int = Field(description="ID of the Health Care Professional to recommend products for")

@tool("product_recommendation", args_schema=ProductRecommendationInput)
def product_recommendation(hcp_id: int) -> str:
    """Recommends products using previous interactions."""
    db = get_db_session()
    try:
        # Fetch past interactions to see what was discussed
        interactions = crud.get_interactions_by_hcp(db, hcp_id)
        discussed_products = [i.products_discussed for i in interactions if i.products_discussed]
        
        # Fetch all available products
        products = db.query(Product).all()
        all_products = [f"{p.product_name} ({p.category})" for p in products]
        
        return (
            f"Doctor has previously discussed: {', '.join(discussed_products)}. "
            f"Available products in catalogue: {', '.join(all_products)}. "
            "Please analyze the previously discussed products and recommend suitable complementary or new products from the catalogue."
        )
    except Exception as e:
        return f"Error getting product recommendations: {str(e)}"

TOOLS = [
    log_interaction,
    edit_interaction,
    search_hcp,
    interaction_history,
    meeting_summary,
    schedule_followup,
    product_recommendation
]
