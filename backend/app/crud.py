# backend/app/crud.py
from sqlalchemy.orm import Session
from decimal import Decimal

from . import models, schemas
from .auth import get_password_hash, verify_password   # ← Важный импорт

COMMISSION_RATE = 0.10

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed = get_password_hash(user.password)
    
    # Первый зарегистрированный пользователь становится администратором
    existing_users = db.query(models.User).count()
    role = models.UserRole.ADMIN if existing_users == 0 else user.role

    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hashed,
        role=role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, username: str, password: str):
    user = get_user_by_username(db, username)
    if not user or not verify_password(password, user.hashed_password):
        return False
    return user

# === DEAL ===
def create_deal(db: Session, deal: schemas.DealCreate, seller_id: str):
    commission = float(Decimal(str(deal.price)) * Decimal(str(COMMISSION_RATE)))
    db_deal = models.Deal(
        seller_id=seller_id,
        seller_fio=deal.seller_fio,
        seller_phone=deal.seller_phone,
        avito_link=deal.avito_link,
        product=deal.product,
        price=deal.price,
        commission=commission,
        status=models.DealStatus.CREATED
    )
    db.add(db_deal)
    db.commit()
    db.refresh(db_deal)
    return db_deal

def get_deal(db: Session, deal_id: str):
    return db.query(models.Deal).filter(models.Deal.id == deal_id).first()

def get_all_deals(db: Session):
    return db.query(models.Deal).order_by(models.Deal.created_at.desc()).all()

def update_deal_status(db: Session, deal_id: str, new_status: models.DealStatus):
    deal = get_deal(db, deal_id)
    if deal:
        deal.status = new_status
        db.commit()
        db.refresh(deal)
    return deal

def set_buyer(db: Session, deal_id: str, buyer_id: str):
    deal = get_deal(db, deal_id)
    if deal and not deal.buyer_id:
        deal.buyer_id = buyer_id
        db.commit()
        db.refresh(deal)
    return deal

# === MESSAGES ===
def create_message(db: Session, deal_id: str, sender_id: str, text: str):
    msg = models.Message(deal_id=deal_id, sender_id=sender_id, text=text)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

def get_messages(db: Session, deal_id: str):
    return db.query(models.Message)\
        .filter(models.Message.deal_id == deal_id)\
        .order_by(models.Message.created_at.asc()).all()