from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

from app.config import settings
from app.database import Base, engine
from app.routers import auth, troubleshoot, services, technicians, bookings, customers, admin

# Create tables if they don't exist yet
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Fixora API",
    description="AI-assisted Smart Home Service Platform — Diagnose First. Book Only When Needed.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

app.include_router(auth.router)
app.include_router(troubleshoot.router)
app.include_router(services.router)
app.include_router(technicians.router)
app.include_router(bookings.router)
app.include_router(customers.router)
app.include_router(admin.router)


@app.get("/health")
def health_check():
    return {"status": "ok"}


# Single-port Unified Production Serving (Serves React SPA frontend if static folder exists)
static_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static"))
if os.path.exists(static_dir):
    assets_dir = os.path.join(static_dir, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="static_assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api") or full_path.startswith("docs") or full_path.startswith("redoc") or full_path.startswith("openapi.json"):
            raise HTTPException(status_code=404, detail="API route not found")
        target_file = os.path.join(static_dir, full_path)
        if full_path and os.path.isfile(target_file):
            return FileResponse(target_file)
        index_file = os.path.join(static_dir, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return {"message": "Welcome to the Fixora API", "docs": "/docs"}
else:
    @app.get("/")
    def root():
        return {
            "message": "Welcome to the Fixora API",
            "tagline": "Diagnose First. Book Only When Needed.",
            "docs": "/docs",
        }

