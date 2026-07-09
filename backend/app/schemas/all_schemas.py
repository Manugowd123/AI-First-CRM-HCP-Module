from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date

class UserBase(BaseModel):
    name: str
    email: str
    role: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None

class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class HCPBase(BaseModel):
    doctor_name: str
    specialization: str
    hospital: str
    city: str
    phone: str
    email: str

class HCPCreate(HCPBase):
    pass

class HCPResponse(HCPBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class InteractionBase(BaseModel):
    hcp_id: int
    interaction_date: date
    interaction_type: str
    summary: str
    sentiment: str
    products_discussed: str
    follow_up_date: Optional[date] = None
    action_items: str

class InteractionCreate(InteractionBase):
    pass

class InteractionUpdate(InteractionBase):
    pass

class InteractionResponse(InteractionBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    product_name: str
    category: str
    description: str

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    product_name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None

class ProductResponse(ProductBase):
    id: int
    
    class Config:
        from_attributes = True

class FollowupBase(BaseModel):
    interaction_id: int
    follow_up_date: date
    status: str
    notes: str

class FollowupCreate(FollowupBase):
    pass

class FollowupResponse(FollowupBase):
    id: int
    
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    hcp_id: int
