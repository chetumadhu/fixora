import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey,
    Text, Enum, UniqueConstraint
)
from sqlalchemy.orm import relationship

from app.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class UserRole(str, enum.Enum):
    customer = "customer"
    technician = "technician"
    admin = "admin"


class TechnicianStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class BookingStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"
    in_progress = "in_progress"
    completed = "completed"
    cancelled = "cancelled"


class ComplaintStatus(str, enum.Enum):
    open = "open"
    in_review = "in_review"
    resolved = "resolved"


class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    name = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.customer)
    address = Column(String(255), nullable=True)
    avatar_url = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    technician_profile = relationship("Technician", back_populates="user", uselist=False, cascade="all, delete-orphan")
    bookings = relationship("Booking", back_populates="customer", foreign_keys="Booking.customer_id")
    reviews = relationship("Review", back_populates="customer")
    notifications = relationship("Notification", back_populates="user")
    complaints = relationship("Complaint", back_populates="customer")


class ServiceCategory(Base):
    __tablename__ = "service_categories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), unique=True, nullable=False)
    icon = Column(String(50), nullable=True)
    description = Column(String(255), nullable=True)
    base_price_min = Column(Float, default=0)
    base_price_max = Column(Float, default=0)
    is_active = Column(Boolean, default=True)

    services = relationship("Service", back_populates="category")


class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, autoincrement=True)
    category_id = Column(Integer, ForeignKey("service_categories.id"), nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    price_min = Column(Float, default=0)
    price_max = Column(Float, default=0)
    is_active = Column(Boolean, default=True)

    category = relationship("ServiceCategory", back_populates="services")


class Technician(Base):
    __tablename__ = "technicians"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    experience_years = Column(Integer, default=0)
    skills = Column(String(500), nullable=True)  # comma-separated
    category_id = Column(Integer, ForeignKey("service_categories.id"), nullable=True)
    id_document_url = Column(String(255), nullable=True)
    availability = Column(String(255), nullable=True)  # e.g. "Mon-Sat 9am-7pm"
    status = Column(Enum(TechnicianStatus), default=TechnicianStatus.pending)
    rating_avg = Column(Float, default=0.0)
    rating_count = Column(Integer, default=0)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    user = relationship("User", back_populates="technician_profile")
    category = relationship("ServiceCategory")
    bookings = relationship("Booking", back_populates="technician")


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    customer_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    technician_id = Column(String(36), ForeignKey("technicians.id"), nullable=True)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    problem_description = Column(Text, nullable=True)
    diagnosis_session_id = Column(String(36), ForeignKey("diagnosis_sessions.id"), nullable=True)
    address = Column(String(255), nullable=False)
    scheduled_time = Column(DateTime, nullable=True)
    status = Column(Enum(BookingStatus), default=BookingStatus.pending)
    estimated_price_min = Column(Float, nullable=True)
    estimated_price_max = Column(Float, nullable=True)
    final_price = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    customer = relationship("User", back_populates="bookings", foreign_keys=[customer_id])
    technician = relationship("Technician", back_populates="bookings")
    service = relationship("Service")
    review = relationship("Review", back_populates="booking", uselist=False)


class Review(Base):
    __tablename__ = "reviews"
    __table_args__ = (UniqueConstraint("booking_id", name="uq_review_booking"),)

    id = Column(String(36), primary_key=True, default=gen_uuid)
    booking_id = Column(String(36), ForeignKey("bookings.id"), nullable=False)
    customer_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    technician_id = Column(String(36), ForeignKey("technicians.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    booking = relationship("Booking", back_populates="review")
    customer = relationship("User", back_populates="reviews")


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    customer_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    booking_id = Column(String(36), ForeignKey("bookings.id"), nullable=True)
    subject = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(Enum(ComplaintStatus), default=ComplaintStatus.open)
    created_at = Column(DateTime, default=datetime.utcnow)

    customer = relationship("User", back_populates="complaints")


class DiagnosisSession(Base):
    __tablename__ = "diagnosis_sessions"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    customer_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    problem_key = Column(String(100), nullable=False)
    answers = Column(Text, nullable=True)  # JSON-encoded Q&A trail
    resolved = Column(Boolean, default=False)
    suggested_category_id = Column(Integer, ForeignKey("service_categories.id"), nullable=True)
    estimated_price_min = Column(Float, nullable=True)
    estimated_price_max = Column(Float, nullable=True)
    difficulty = Column(String(30), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    title = Column(String(150), nullable=False)
    message = Column(String(500), nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")
