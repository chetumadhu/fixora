from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role

router = APIRouter(prefix="/api", tags=["Profile / Reviews / Complaints / Notifications"])


# ---------- Profile ----------
@router.get("/profile/me", response_model=schemas.UserOut)
def get_my_profile(current_user: models.User = Depends(get_current_user)):
    return current_user


@router.patch("/profile/me", response_model=schemas.UserOut)
def update_my_profile(
    payload: schemas.ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return current_user


# ---------- Reviews ----------
@router.post("/reviews", response_model=schemas.ReviewOut, status_code=201)
def create_review(
    payload: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("customer")),
):
    booking = db.query(models.Booking).filter(
        models.Booking.id == payload.booking_id, models.Booking.customer_id == current_user.id
    ).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status != models.BookingStatus.completed:
        raise HTTPException(status_code=400, detail="You can only review completed bookings")
    if booking.review:
        raise HTTPException(status_code=400, detail="This booking has already been reviewed")

    review = models.Review(
        booking_id=booking.id,
        customer_id=current_user.id,
        technician_id=booking.technician_id,
        rating=payload.rating,
        comment=payload.comment,
    )
    db.add(review)

    tech = db.query(models.Technician).filter(models.Technician.id == booking.technician_id).first()
    if tech:
        total_score = tech.rating_avg * tech.rating_count + payload.rating
        tech.rating_count += 1
        tech.rating_avg = round(total_score / tech.rating_count, 2)

    db.commit()
    db.refresh(review)
    return review


@router.get("/reviews/technician/{technician_id}", response_model=list[schemas.ReviewOut])
def list_technician_reviews(technician_id: str, db: Session = Depends(get_db)):
    return db.query(models.Review).filter(models.Review.technician_id == technician_id).order_by(
        models.Review.created_at.desc()
    ).all()


# ---------- Complaints ----------
@router.post("/complaints", response_model=schemas.ComplaintOut, status_code=201)
def create_complaint(
    payload: schemas.ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("customer")),
):
    complaint = models.Complaint(
        customer_id=current_user.id,
        booking_id=payload.booking_id,
        subject=payload.subject,
        description=payload.description,
    )
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    return complaint


@router.get("/complaints/me", response_model=list[schemas.ComplaintOut])
def my_complaints(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("customer")),
):
    return db.query(models.Complaint).filter(models.Complaint.customer_id == current_user.id).order_by(
        models.Complaint.created_at.desc()
    ).all()


# ---------- Notifications ----------
@router.get("/notifications/me", response_model=list[schemas.NotificationOut])
def my_notifications(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return db.query(models.Notification).filter(models.Notification.user_id == current_user.id).order_by(
        models.Notification.created_at.desc()
    ).all()


@router.post("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    notif = db.query(models.Notification).filter(
        models.Notification.id == notification_id, models.Notification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"message": "Marked as read"}
