from typing import Annotated, Sequence, TypedDict

from langchain_core.messages import BaseMessage, SystemMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode
from langchain_groq import ChatGroq

from app.tools.interaction_tools import TOOLS
from app.prompts.agent_prompts import AGENT_SYSTEM_PROMPT
from app.config.settings import settings


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]


def setup_agent():
    # Updated Groq model (gemma2-9b-it is deprecated)
    llm = ChatGroq(
        model="llama-3.3-70b-versatile",
        api_key=settings.GROQ_API_KEY,
        temperature=0
    )

    llm_with_tools = llm.bind_tools(TOOLS)

    def call_model(state: AgentState):
        messages = list(state["messages"])

        # Add system prompt only once
        if not any(isinstance(msg, SystemMessage) for msg in messages):
            messages.insert(0, SystemMessage(content=AGENT_SYSTEM_PROMPT))

        response = llm_with_tools.invoke(messages)
        return {"messages": [response]}

    def should_continue(state: AgentState):
        last_message = state["messages"][-1]

        if getattr(last_message, "tool_calls", None):
            return "tools"

        return END

    tool_node = ToolNode(TOOLS)

    workflow = StateGraph(AgentState)

    workflow.add_node("agent", call_model)
    workflow.add_node("tools", tool_node)

    workflow.add_edge(START, "agent")
    workflow.add_conditional_edges(
        "agent",
        should_continue,
        {
            "tools": "tools",
            END: END,
        },
    )
    workflow.add_edge("tools", "agent")

    return workflow.compile()


# Initialize Agent
try:
    agent_app = setup_agent()
except Exception as e:
    agent_app = None
    print(f"Warning: Could not initialize LangGraph agent: {e}")