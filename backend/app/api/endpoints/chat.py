from fastapi import APIRouter, HTTPException
from app.schemas.all_schemas import ChatRequest
from app.langgraph.agent import agent_app
from langchain_core.messages import HumanMessage

router = APIRouter()

@router.post("/chat")
def chat_with_agent(request: ChatRequest):
    if not agent_app:
        raise HTTPException(status_code=500, detail="Agent not initialized (check API Key).")
    
    # We pass the hcp_id as context in the message, or the agent can ask for it
    message_content = f"User says: {request.message}\nContext: The current HCP ID we are talking about might be {request.hcp_id} if relevant."
    
    state = {"messages": [HumanMessage(content=message_content)]}
    try:
        result = agent_app.invoke(state)
        # Extract the last AI message
        ai_response = result["messages"][-1].content
        return {"response": ai_response, "extracted_data": {}} 
        # extracted_data could be populated if we parsed structured output from the agent
        # For now the agent directly logs it to DB via tools
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
