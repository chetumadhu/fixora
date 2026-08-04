from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import require_role

router = APIRouter(prefix="/api/services", tags=["Services & Categories"])


@router.get("/categories", response_model=list[schemas.ServiceCategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(models.ServiceCategory).filter(models.ServiceCategory.is_active == True).all()  # noqa: E712


@router.get("", response_model=list[schemas.ServiceOut])
def list_services(category_id: int | None = None, db: Session = Depends(get_db)):
    q = db.query(models.Service).filter(models.Service.is_active == True)  # noqa: E712
    if category_id:
        q = q.filter(models.Service.category_id == category_id)
    return q.all()


@router.get("/{service_id}", response_model=schemas.ServiceOut)
def get_service(service_id: int, db: Session = Depends(get_db)):
    service = db.query(models.Service).filter(models.Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


# ---- Admin-only management ----
@router.post("/categories", response_model=schemas.ServiceCategoryOut, status_code=201)
def create_category(
    payload: schemas.ServiceCategoryCreate,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    if db.query(models.ServiceCategory).filter(models.ServiceCategory.name == payload.name).first():
        raise HTTPException(status_code=400, detail="Category already exists")
    category = models.ServiceCategory(**payload.dict())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.post("", response_model=schemas.ServiceOut, status_code=201)
def create_service(
    payload: schemas.ServiceCreate,
    db: Session = Depends(get_db),
    _admin=Depends(require_role("admin")),
):
    category = db.query(models.ServiceCategory).filter(models.ServiceCategory.id == payload.category_id).first()
    if not category:
        raise HTTPException(status_code=400, detail="Invalid category")
    service = models.Service(**payload.dict())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


@router.delete("/{service_id}", status_code=204)
def delete_service(service_id: int, db: Session = Depends(get_db), _admin=Depends(require_role("admin"))):
    service = db.query(models.Service).filter(models.Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    service.is_active = False
    db.commit()
    return None
