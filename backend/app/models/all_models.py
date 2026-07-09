from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    email = Column(String(255), unique=True, index=True)
    password = Column(String(255))
    role = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)

class HCP(Base):
    __tablename__ = "hcp"
    
    id = Column(Integer, primary_key=True, index=True)
    doctor_name = Column(String(255))
    specialization = Column(String(255))
    hospital = Column(String(255))
    city = Column(String(255))
    phone = Column(String(50))
    email = Column(String(255), unique=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    interactions = relationship("Interaction", back_populates="hcp")

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcp.id"))
    interaction_date = Column(Date)
    interaction_type = Column(String(100))
    summary = Column(Text)
    sentiment = Column(String(50))
    products_discussed = Column(Text)
    follow_up_date = Column(Date, nullable=True)
    action_items = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    hcp = relationship("HCP", back_populates="interactions")
    followups = relationship("Followup", back_populates="interaction")

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String(255))
    category = Column(String(255))
    description = Column(Text)

class Followup(Base):
    __tablename__ = "followups"
    
    id = Column(Integer, primary_key=True, index=True)
    interaction_id = Column(Integer, ForeignKey("interactions.id"))
    follow_up_date = Column(Date)
    status = Column(String(50))
    notes = Column(Text)
    
    interaction = relationship("Interaction", back_populates="followups")
