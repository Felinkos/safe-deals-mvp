# backend/app/schemas.py
from pydantic import BaseModel, EmailStr
from datetime import datetime
from .models import DealStatus, UserRole
from typing import Optional

# ====================== AUTH ======================
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.USER

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    username: Optional[str] = None

# ====================== DEAL ======================
class DealCreate(BaseModel):
    seller_fio: str
    seller_phone: str
    avito_link: str
    product: str
    price: float

class DealResponse(BaseModel):
    id: str
    status: DealStatus
    created_at: datetime
    seller_id: str
    buyer_id: Optional[str]
    seller_fio: str
    seller_phone: str
    avito_link: str
    product: str
    price: float
    commission: float

    class Config:
        from_attributes = True

class StatusUpdate(BaseModel):
    status: DealStatus

# ====================== MESSAGE ======================
class MessageCreate(BaseModel):
    text: str

class MessageResponse(BaseModel):
    id: str
    deal_id: str
    sender_id: str
    text: str
    created_at: datetime
    sender_username: Optional[str] = None

    class Config:
        from_attributes = True