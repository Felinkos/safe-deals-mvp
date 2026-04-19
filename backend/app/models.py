# backend/app/models.py
from sqlalchemy import Column, String, Float, DateTime, Enum as SQLEnum, ForeignKey, Text
from sqlalchemy.orm import declarative_base, relationship
from sqlalchemy.sql import func
import uuid
from enum import Enum as PyEnum

Base = declarative_base()

# ====================== ENUM ======================
class DealStatus(str, PyEnum):
    CREATED = "CREATED"
    CONFIRMED = "CONFIRMED"
    PAID = "PAID"
    SHIPPED = "SHIPPED"
    RECEIVED = "RECEIVED"
    BY_RECEIVER_OK = "BY_RECEIVER_OK"
    PAYOUT_OK = "PAYOUT_OK"
    COMPLETED = "COMPLETED"
    DISPUTE = "DISPUTE"

class UserRole(str, PyEnum):
    USER = "USER"
    ADMIN = "ADMIN"

# ====================== USER ======================
class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.USER, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Связь с сделками
    deals_as_seller = relationship("Deal", foreign_keys="Deal.seller_id", back_populates="seller")
    deals_as_buyer = relationship("Deal", foreign_keys="Deal.buyer_id", back_populates="buyer")

    def __repr__(self):
        return f"<User {self.username} ({self.role})>"

# ====================== DEAL ======================
class Deal(Base):
    __tablename__ = "deals"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    status = Column(SQLEnum(DealStatus), default=DealStatus.CREATED, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Продавец (обязательно)
    seller_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    buyer_id = Column(String(36), ForeignKey("users.id"), nullable=True)

    seller_fio = Column(String(255), nullable=False)
    seller_phone = Column(String(50), nullable=False)
    avito_link = Column(String(500), nullable=False)
    product = Column(String(500), nullable=False)
    price = Column(Float, nullable=False)
    commission = Column(Float, nullable=False)

    # Связи
    seller = relationship("User", foreign_keys=[seller_id], back_populates="deals_as_seller")
    buyer = relationship("User", foreign_keys=[buyer_id], back_populates="deals_as_buyer")
    messages = relationship("Message", back_populates="deal", cascade="all, delete-orphan")

# ====================== MESSAGE (чат) ======================
class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    deal_id = Column(String(36), ForeignKey("deals.id"), nullable=False)
    sender_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    deal = relationship("Deal", back_populates="messages")
    sender = relationship("User")