# backend/app/main.py
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from . import models, schemas, crud, database, auth

app = FastAPI(title="Safe Deals MVP v2")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ====================== AUTH ======================
@app.post("/register", response_model=schemas.Token)
def register(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    if crud.get_user_by_username(db, user.username):
        raise HTTPException(status_code=400, detail="Пользователь уже существует")
    db_user = crud.create_user(db, user)
    token = auth.create_access_token({"sub": db_user.username})
    return {"access_token": token}

@app.post("/login", response_model=schemas.Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = crud.authenticate_user(db, form.username, form.password)
    if not user:
        raise HTTPException(status_code=401, detail="Неверные данные")
    token = auth.create_access_token({"sub": user.username})
    return {"access_token": token}

# ====================== PROTECTED ======================
@app.post("/deals/", response_model=schemas.DealResponse)
def create_deal(
    deal: schemas.DealCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    return crud.create_deal(db, deal, current_user.id)

@app.get("/deals/{deal_id}", response_model=schemas.DealResponse)
def read_deal(deal_id: str, db: Session = Depends(database.get_db)):
    deal = crud.get_deal(db, deal_id)
    if not deal:
        raise HTTPException(404, "Сделка не найдена")
    return deal

@app.get("/deals/", response_model=list[schemas.DealResponse])
def read_all_deals(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(403, "Только админ")
    return crud.get_all_deals(db)

@app.patch("/deals/{deal_id}/status", response_model=schemas.DealResponse)
def change_status(
    deal_id: str,
    status_update: schemas.StatusUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(403, "Только админ")
    deal = crud.update_deal_status(db, deal_id, status_update.status)
    if not deal:
        raise HTTPException(404, "Сделка не найдена")
    return deal

# ====================== ЧАТ ======================
@app.post("/deals/{deal_id}/messages", response_model=schemas.MessageResponse)
def send_message(
    deal_id: str,
    message: schemas.MessageCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    deal = crud.get_deal(db, deal_id)
    if not deal:
        raise HTTPException(404, "Сделка не найдена")
    msg = crud.create_message(db, deal_id, current_user.id, message.text)
    # Добавляем username для фронта
    msg.sender_username = current_user.username
    return msg

@app.get("/deals/{deal_id}/messages", response_model=list[schemas.MessageResponse])
def get_messages(deal_id: str, db: Session = Depends(database.get_db)):
    messages = crud.get_messages(db, deal_id)
    for m in messages:
        m.sender_username = m.sender.username  # для удобства фронта
    return messages

# ====================== CONFIRM BUYER ======================
@app.post("/deals/{deal_id}/confirm")
def confirm_participation(
    deal_id: str,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    deal = crud.get_deal(db, deal_id)
    if not deal or deal.status != models.DealStatus.CREATED:
        raise HTTPException(400, "Нельзя подтвердить")
    if deal.seller_id == current_user.id:
        raise HTTPException(400, "Продавец не может быть покупателем")
    crud.set_buyer(db, deal_id, current_user.id)
    crud.update_deal_status(db, deal_id, models.DealStatus.CONFIRMED)
    return {"status": "success"}