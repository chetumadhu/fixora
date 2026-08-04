from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app import models, schemas
from app.database import get_db
from app.auth import require_role

router = APIRouter(prefix="/api/admin", tags=["Admin"])


# ---------- Dashboard Analytics ----------
@router.get("/stats", response_model=schemas.AdminStats)
def dashboard_stats(db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    total_customers = db.query(models.User).filter(models.User.role == models.UserRole.customer).count()
    total_technicians = db.query(models.Technician).count()
    pending_technicians = db.query(models.Technician).filter(
        models.Technician.status == models.TechnicianStatus.pending
    ).count()
    total_bookings = db.query(models.Booking).count()
    completed_bookings = db.query(models.Booking).filter(
        models.Booking.status == models.BookingStatus.completed
    ).count()
    total_revenue = db.query(func.coalesce(func.sum(models.Booking.final_price), 0.0)).filter(
        models.Booking.status == models.BookingStatus.completed
    ).scalar()
    total_complaints = db.query(models.Complaint).count()
    open_complaints = db.query(models.Complaint).filter(
        models.Complaint.status == models.ComplaintStatus.open
    ).count()

    return schemas.AdminStats(
        total_customers=total_customers,
        total_technicians=total_technicians,
        pending_technicians=pending_technicians,
        total_bookings=total_bookings,
        completed_bookings=completed_bookings,
        total_revenue=float(total_revenue or 0),
        total_complaints=total_complaints,
        open_complaints=open_complaints,
    )


# ---------- Manage Customers ----------
@router.get("/customers", response_model=list[schemas.UserOut])
def list_customers(search: str | None = None, db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    q = db.query(models.User).filter(models.User.role == models.UserRole.customer)
    if search:
        like = f"%{search}%"
        q = q.filter((models.User.name.ilike(like)) | (models.User.email.ilike(like)))
    return q.all()


@router.patch("/customers/{user_id}/toggle-active", response_model=schemas.UserOut)
def toggle_customer_active(user_id: str, db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    user = db.query(models.User).filter(
        models.User.id == user_id, models.User.role == models.UserRole.customer
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Customer not found")
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user


# ---------- Manage / Approve Technicians ----------
@router.get("/technicians", response_model=list[schemas.TechnicianOut])
def list_all_technicians(
    status: str | None = None,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    q = db.query(models.Technician)
    if status:
        q = q.filter(models.Technician.status == status)
    technicians = q.all()
    return [
        schemas.TechnicianOut(
            id=t.id, user_id=t.user_id, name=t.user.name, email=t.user.email, phone=t.user.phone,
            experience_years=t.experience_years, skills=t.skills, category_id=t.category_id,
            status=t.status.value, rating_avg=t.rating_avg, rating_count=t.rating_count,
            availability=t.availability,
        )
        for t in technicians
    ]


@router.patch("/technicians/{technician_id}/status")
def update_technician_status(
    technician_id: str,
    payload: schemas.TechnicianStatusUpdate,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    tech = db.query(models.Technician).filter(models.Technician.id == technician_id).first()
    if not tech:
        raise HTTPException(status_code=404, detail="Technician not found")
    if payload.status not in ("approved", "rejected", "pending"):
        raise HTTPException(status_code=400, detail="Invalid status")

    tech.status = models.TechnicianStatus(payload.status)
    db.commit()

    notif = models.Notification(
        user_id=tech.user_id,
        title="Application Update",
        message=f"Your technician application has been {payload.status}.",
    )
    db.add(notif)
    db.commit()

    return {"message": f"Technician {payload.status}."}


# ---------- Manage Bookings ----------
@router.get("/bookings", response_model=list[schemas.BookingOut])
def list_all_bookings(
    status: str | None = None,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    q = db.query(models.Booking)
    if status:
        q = q.filter(models.Booking.status == status)
    return q.order_by(models.Booking.created_at.desc()).all()


# ---------- Manage Reviews ----------
@router.get("/reviews", response_model=list[schemas.ReviewOut])
def list_all_reviews(db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    return db.query(models.Review).order_by(models.Review.created_at.desc()).all()


@router.delete("/reviews/{review_id}", status_code=204)
def delete_review(review_id: str, db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    db.delete(review)
    db.commit()
    return None


# ---------- Manage Complaints ----------
@router.get("/complaints", response_model=list[schemas.ComplaintOut])
def list_all_complaints(
    status: str | None = None,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    q = db.query(models.Complaint)
    if status:
        q = q.filter(models.Complaint.status == status)
    return q.order_by(models.Complaint.created_at.desc()).all()


@router.patch("/complaints/{complaint_id}/status", response_model=schemas.ComplaintOut)
def update_complaint_status(
    complaint_id: str,
    payload: schemas.ComplaintStatusUpdate,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    complaint = db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.status = models.ComplaintStatus(payload.status)
    db.commit()
    db.refresh(complaint)
    return complaint


# ---------- Manage Categories (admin convenience alias) ----------
@router.get("/categories", response_model=list[schemas.ServiceCategoryOut])
def admin_list_categories(db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    return db.query(models.ServiceCategory).all()
