from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user, require_role

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])

VALID_TECH_TRANSITIONS = {
    models.BookingStatus.pending: {models.BookingStatus.accepted, models.BookingStatus.rejected},
    models.BookingStatus.accepted: {models.BookingStatus.in_progress, models.BookingStatus.cancelled},
    models.BookingStatus.in_progress: {models.BookingStatus.completed},
}


@router.post("", response_model=schemas.BookingOut, status_code=201)
def create_booking(
    payload: schemas.BookingCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("customer")),
):
    service = db.query(models.Service).filter(models.Service.id == payload.service_id).first()
    if not service:
        raise HTTPException(status_code=400, detail="Invalid service")

    technician = None
    if payload.technician_id:
        technician = db.query(models.Technician).filter(
            models.Technician.id == payload.technician_id,
            models.Technician.status == models.TechnicianStatus.approved,
        ).first()
        if not technician:
            raise HTTPException(status_code=400, detail="Selected technician is not available")

    diagnosis = None
    est_min, est_max = service.price_min, service.price_max
    if payload.diagnosis_session_id:
        diagnosis = db.query(models.DiagnosisSession).filter(
            models.DiagnosisSession.id == payload.diagnosis_session_id
        ).first()
        if diagnosis and diagnosis.estimated_price_min is not None:
            est_min, est_max = diagnosis.estimated_price_min, diagnosis.estimated_price_max

    booking = models.Booking(
        customer_id=current_user.id,
        technician_id=technician.id if technician else None,
        service_id=service.id,
        problem_description=payload.problem_description,
        diagnosis_session_id=diagnosis.id if diagnosis else None,
        address=payload.address,
        scheduled_time=payload.scheduled_time,
        status=models.BookingStatus.pending,
        estimated_price_min=est_min,
        estimated_price_max=est_max,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)

    if technician:
        notif = models.Notification(
            user_id=technician.user_id,
            title="New Booking Request",
            message=f"You have a new booking request for {service.name}.",
        )
        db.add(notif)
        db.commit()

    return booking


@router.get("/me", response_model=list[schemas.BookingOut])
def my_bookings(
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("customer")),
):
    q = db.query(models.Booking).filter(models.Booking.customer_id == current_user.id)
    if status:
        q = q.filter(models.Booking.status == status)
    return q.order_by(models.Booking.created_at.desc()).all()


@router.get("/{booking_id}", response_model=schemas.BookingOut)
def get_booking(
    booking_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    allowed = (
        booking.customer_id == current_user.id
        or (current_user.role == models.UserRole.technician and booking.technician
            and booking.technician.user_id == current_user.id)
        or current_user.role == models.UserRole.admin
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="Not authorized to view this booking")
    return booking


@router.post("/{booking_id}/cancel", response_model=schemas.BookingOut)
def cancel_booking(
    booking_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("customer")),
):
    booking = db.query(models.Booking).filter(
        models.Booking.id == booking_id, models.Booking.customer_id == current_user.id
    ).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status in (models.BookingStatus.completed, models.BookingStatus.cancelled):
        raise HTTPException(status_code=400, detail=f"Cannot cancel a booking that is already {booking.status.value}")

    booking.status = models.BookingStatus.cancelled
    db.commit()
    db.refresh(booking)
    return booking


@router.patch("/{booking_id}/status", response_model=schemas.BookingOut)
def update_booking_status(
    booking_id: str,
    payload: schemas.BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_role("technician")),
):
    tech = db.query(models.Technician).filter(models.Technician.user_id == current_user.id).first()
    booking = db.query(models.Booking).filter(
        models.Booking.id == booking_id, models.Booking.technician_id == tech.id
    ).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    try:
        new_status = models.BookingStatus(payload.status)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid status value")

    allowed_next = VALID_TECH_TRANSITIONS.get(booking.status, set())
    if new_status not in allowed_next:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot move booking from '{booking.status.value}' to '{new_status.value}'",
        )

    booking.status = new_status
    db.commit()
    db.refresh(booking)

    notif = models.Notification(
        user_id=booking.customer_id,
        title="Booking Update",
        message=f"Your booking status changed to '{new_status.value}'.",
    )
    db.add(notif)
    db.commit()

    return booking
