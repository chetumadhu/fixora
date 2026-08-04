from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# ---------- Auth ----------
class RegisterCustomer(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    password: str = Field(min_length=6)
    address: Optional[str] = None


class RegisterTechnician(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str = Field(min_length=6)
    address: str
    experience_years: int = 0
    skills: str
    category_id: int
    availability: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str
    user_id: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    reset_code: str
    new_password: str = Field(min_length=6)


# ---------- User / Profile ----------
class UserOut(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    role: str
    address: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    avatar_url: Optional[str] = None


# ---------- Service / Category ----------
class ServiceCategoryOut(BaseModel):
    id: int
    name: str
    icon: Optional[str] = None
    description: Optional[str] = None
    base_price_min: float
    base_price_max: float
    is_active: bool

    class Config:
        from_attributes = True


class ServiceCategoryCreate(BaseModel):
    name: str
    icon: Optional[str] = None
    description: Optional[str] = None
    base_price_min: float = 0
    base_price_max: float = 0


class ServiceOut(BaseModel):
    id: int
    category_id: int
    name: str
    description: Optional[str] = None
    price_min: float
    price_max: float
    is_active: bool

    class Config:
        from_attributes = True


class ServiceCreate(BaseModel):
    category_id: int
    name: str
    description: Optional[str] = None
    price_min: float = 0
    price_max: float = 0


# ---------- Technician ----------
class TechnicianOut(BaseModel):
    id: str
    user_id: str
    name: str
    email: str
    phone: Optional[str] = None
    experience_years: int
    skills: Optional[str] = None
    category_id: Optional[int] = None
    status: str
    rating_avg: float
    rating_count: int
    availability: Optional[str] = None

    class Config:
        from_attributes = True


class TechnicianStatusUpdate(BaseModel):
    status: str  # approved / rejected


# ---------- AI Troubleshooting ----------
class DiagnosisStartRequest(BaseModel):
    problem_key: str


class DiagnosisAnswerRequest(BaseModel):
    session_id: str
    question_id: str
    answer: str


class DiagnosisStepResponse(BaseModel):
    session_id: str
    finished: bool
    question_id: Optional[str] = None
    question_text: Optional[str] = None
    options: Optional[List[str]] = None
    result: Optional[dict] = None


# ---------- Booking ----------
class BookingCreate(BaseModel):
    service_id: int
    technician_id: Optional[str] = None
    problem_description: Optional[str] = None
    diagnosis_session_id: Optional[str] = None
    address: str
    scheduled_time: Optional[datetime] = None


class BookingStatusUpdate(BaseModel):
    status: str


class BookingOut(BaseModel):
    id: str
    customer_id: str
    technician_id: Optional[str] = None
    service_id: int
    problem_description: Optional[str] = None
    address: str
    scheduled_time: Optional[datetime] = None
    status: str
    estimated_price_min: Optional[float] = None
    estimated_price_max: Optional[float] = None
    final_price: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Review ----------
class ReviewCreate(BaseModel):
    booking_id: str
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None


class ReviewOut(BaseModel):
    id: str
    booking_id: str
    customer_id: str
    technician_id: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Complaint ----------
class ComplaintCreate(BaseModel):
    booking_id: Optional[str] = None
    subject: str
    description: str


class ComplaintOut(BaseModel):
    id: str
    customer_id: str
    booking_id: Optional[str] = None
    subject: str
    description: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ComplaintStatusUpdate(BaseModel):
    status: str


# ---------- Notifications ----------
class NotificationOut(BaseModel):
    id: str
    title: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Admin analytics ----------
class AdminStats(BaseModel):
    total_customers: int
    total_technicians: int
    pending_technicians: int
    total_bookings: int
    completed_bookings: int
    total_revenue: float
    total_complaints: int
    open_complaints: int
