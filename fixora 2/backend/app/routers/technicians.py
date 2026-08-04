from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role

router = APIRouter(prefix="/api/technicians", tags=["Technicians"])


def _to_out(t: models.Technician) -> schemas.TechnicianOut:
    return schemas.TechnicianOut(
        id=t.id,
        user_id=t.user_id,
        name=t.user.name,
        email=t.user.email,
        phone=t.user.phone,
        experience_years=t.experience_years,
        skills=t.skills,
        category_id=t.category_id,
        status=t.status.value,
        rating_avg=t.rating_avg,
        rating_count=t.rating_count,
        availability=t.availability,
    )


@router.get("", response_model=list[schemas.TechnicianOut])
def list_technicians(category_id: int | None = None, db: Session = Depends(get_db)):
    """Public listing — only approved technicians are visible to customers."""
    q = db.query(models.Technician).filter(models.Technician.status == models.TechnicianStatus.approved)
    if category_id:
        q = q.filter(models.Technician.category_id == category_id)
    return [_to_out(t) for t in q.all()]


@router.get("/me", response_model=schemas.TechnicianOut)
def my_technician_profile(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("technician")),
):
    tech = db.query(models.Technician).filter(models.Technician.user_id == current_user.id).first()
    if not tech:
        raise HTTPException(status_code=404, detail="Technician profile not found")
    return _to_out(tech)


@router.get("/me/bookings", response_model=list[schemas.BookingOut])
def my_technician_bookings(
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("technician")),
):
    tech = db.query(models.Technician).filter(models.Technician.user_id == current_user.id).first()
    if not tech:
        raise HTTPException(status_code=404, detail="Technician profile not found")
    q = db.query(models.Booking).filter(models.Booking.technician_id == tech.id)
    if status:
        q = q.filter(models.Booking.status == status)
    return q.order_by(models.Booking.created_at.desc()).all()


@router.get("/me/reviews", response_model=list[schemas.ReviewOut])
def my_technician_reviews(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("technician")),
):
    tech = db.query(models.Technician).filter(models.Technician.user_id == current_user.id).first()
    if not tech:
        raise HTTPException(status_code=404, detail="Technician profile not found")
    return db.query(models.Review).filter(models.Review.technician_id == tech.id).order_by(
        models.Review.created_at.desc()
    ).all()
