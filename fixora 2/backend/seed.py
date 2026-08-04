"""
Seed script — populates the database with the Super Admin account,
service categories, services, and a couple of demo technicians/customers.

Run with:  python seed.py   (from the backend/ directory, with venv active)
"""
from app.database import SessionLocal, Base, engine
from app import models
from app.auth import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ---------------- Admin ----------------
if not db.query(models.User).filter(models.User.email == "admin@fixora.com").first():
    admin = models.User(
        name="Madhuri Shewale",
        email="admin@fixora.com",
        phone="9999999999",
        password_hash=hash_password("madhuri123@"),
        role=models.UserRole.admin,
        address="Fixora HQ",
    )
    db.add(admin)
    print("Created Super Admin: admin@fixora.com")

# ---------------- Categories ----------------
categories_data = [
    ("Electrician", "zap", "Wiring, switches, fans, lighting repairs", 100, 800),
    ("Plumber", "droplet", "Leaks, pipes, taps, drainage", 100, 1500),
    ("Carpenter", "hammer", "Furniture, doors, wood work", 150, 2000),
    ("AC Repair", "wind", "Servicing, gas refill, cooling issues", 300, 3000),
    ("Washing Machine Repair", "refresh-cw", "Repairs and servicing for all brands", 200, 1500),
    ("Refrigerator Repair", "box", "Cooling issues, gas refill, part replacement", 300, 2500),
    ("RO Service", "filter", "Water purifier installation and service", 150, 1200),
    ("Home Cleaning", "home", "Deep cleaning, sanitization", 300, 2500),
    ("Painting", "brush", "Interior and exterior painting", 2000, 25000),
    ("CCTV Installation", "video", "Camera setup and monitoring", 800, 8000),
    ("Pest Control", "shield", "General and termite pest control", 500, 3500),
]

category_objs = {}
for name, icon, desc, pmin, pmax in categories_data:
    existing = db.query(models.ServiceCategory).filter(models.ServiceCategory.name == name).first()
    if not existing:
        cat = models.ServiceCategory(
            name=name, icon=icon, description=desc, base_price_min=pmin, base_price_max=pmax
        )
        db.add(cat)
        db.flush()
        category_objs[name] = cat
        print(f"Created category: {name}")
    else:
        category_objs[name] = existing

db.commit()

# ---------------- Services ----------------
services_data = [
    ("Electrician", "Fan Repair / Installation", 100, 400),
    ("Electrician", "Switchboard Repair", 150, 500),
    ("Electrician", "Full House Wiring Check", 400, 1200),
    ("Plumber", "Tap / Faucet Repair", 80, 300),
    ("Plumber", "Pipe Leakage Fix", 150, 900),
    ("Plumber", "Bathroom Fitting Installation", 300, 1500),
    ("AC Repair", "AC General Service", 400, 700),
    ("AC Repair", "Gas Refill", 1500, 3000),
    ("Washing Machine Repair", "General Service", 300, 600),
    ("Washing Machine Repair", "Motor / Belt Replacement", 500, 1500),
    ("Refrigerator Repair", "General Service", 300, 600),
    ("Refrigerator Repair", "Gas Refill / Compressor Check", 800, 2500),
    ("Home Cleaning", "Full Home Deep Cleaning", 1500, 4500),
    ("Painting", "1 BHK Interior Painting", 8000, 15000),
    ("CCTV Installation", "2-Camera Setup", 3500, 6000),
    ("Pest Control", "General Pest Control", 800, 1800),
]

for cat_name, svc_name, pmin, pmax in services_data:
    exists = db.query(models.Service).filter(models.Service.name == svc_name).first()
    if not exists:
        svc = models.Service(
            category_id=category_objs[cat_name].id,
            name=svc_name,
            description=f"{svc_name} by a Fixora-verified {cat_name.lower()} professional.",
            price_min=pmin,
            price_max=pmax,
        )
        db.add(svc)
        print(f"Created service: {svc_name}")

db.commit()

# ---------------- Demo technician ----------------
if not db.query(models.User).filter(models.User.email == "rajesh.electrician@fixora.com").first():
    tech_user = models.User(
        name="Rajesh Kumar",
        email="rajesh.electrician@fixora.com",
        phone="9812345678",
        password_hash=hash_password("technician123"),
        role=models.UserRole.technician,
        address="Pune, Maharashtra",
    )
    db.add(tech_user)
    db.flush()

    tech = models.Technician(
        user_id=tech_user.id,
        experience_years=6,
        skills="Wiring, Fan Repair, Switchboard, Inverter Setup",
        category_id=category_objs["Electrician"].id,
        availability="Mon-Sat 9am-7pm",
        status=models.TechnicianStatus.approved,
        rating_avg=4.6,
        rating_count=32,
    )
    db.add(tech)
    print("Created demo technician: rajesh.electrician@fixora.com / technician123 (approved)")

# ---------------- Demo customer ----------------
if not db.query(models.User).filter(models.User.email == "demo.customer@fixora.com").first():
    customer = models.User(
        name="Aditi Sharma",
        email="demo.customer@fixora.com",
        phone="9876543210",
        password_hash=hash_password("customer123"),
        role=models.UserRole.customer,
        address="Wakad, Pune",
    )
    db.add(customer)
    print("Created demo customer: demo.customer@fixora.com / customer123")

db.commit()
db.close()
print("\nSeeding complete.")
