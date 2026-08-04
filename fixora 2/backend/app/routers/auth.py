import random
import string
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["Auth"])

# In-memory demo store for password-reset codes (swap for Redis/email in production)
_reset_codes = {}


@router.post("/register/customer", response_model=schemas.TokenResponse, status_code=201)
def register_customer(payload: schemas.RegisterCustomer, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        address=payload.address,
        password_hash=hash_password(payload.password),
        role=models.UserRole.customer,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id, "role": user.role.value})
    return schemas.TokenResponse(access_token=token, role=user.role.value, name=user.name, user_id=user.id)


@router.post("/register/technician", status_code=201)
def register_technician(payload: schemas.RegisterTechnician, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    category = db.query(models.ServiceCategory).filter(models.ServiceCategory.id == payload.category_id).first()
    if not category:
        raise HTTPException(status_code=400, detail="Invalid service category")

    user = models.User(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        address=payload.address,
        password_hash=hash_password(payload.password),
        role=models.UserRole.technician,
    )
    db.add(user)
    db.flush()

    technician = models.Technician(
        user_id=user.id,
        experience_years=payload.experience_years,
        skills=payload.skills,
        category_id=payload.category_id,
        availability=payload.availability,
        status=models.TechnicianStatus.pending,
    )
    db.add(technician)
    db.commit()

    return {
        "message": "Registration submitted successfully. Your account is pending admin approval.",
        "status": "pending",
    }


@router.post("/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated. Contact support.")

    if user.role == models.UserRole.technician:
        tech = db.query(models.Technician).filter(models.Technician.user_id == user.id).first()
        if tech and tech.status != models.TechnicianStatus.approved:
            raise HTTPException(
                status_code=403,
                detail=f"Your technician account is currently '{tech.status.value}'. Please wait for admin approval.",
            )

    token = create_access_token({"sub": user.id, "role": user.role.value})
    return schemas.TokenResponse(access_token=token, role=user.role.value, name=user.name, user_id=user.id)


@router.post("/forgot-password")
def forgot_password(payload: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        # Do not reveal whether the email exists
        return {"message": "If that email exists, a reset code has been generated."}

    code = "".join(random.choices(string.digits, k=6))
    _reset_codes[payload.email] = code

    # DEMO ONLY: in production this would be emailed, not returned in the response.
    return {"message": "Reset code generated (demo mode - would normally be emailed).", "demo_reset_code": code}


@router.post("/reset-password")
def reset_password(payload: schemas.ResetPasswordRequest, db: Session = Depends(get_db)):
    expected = _reset_codes.get(payload.email)
    if not expected or expected != payload.reset_code:
        raise HTTPException(status_code=400, detail="Invalid or expired reset code")

    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.password_hash = hash_password(payload.new_password)
    db.commit()
    del _reset_codes[payload.email]

    return {"message": "Password reset successful. You can now log in."}
