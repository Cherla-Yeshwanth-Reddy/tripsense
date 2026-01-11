from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
from pydantic import BaseModel, ConfigDict
from typing import List
from datetime import datetime, timezone
from passlib.context import CryptContext
import uuid
import os
import logging

# ================= SETUP =================

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("server")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(p: str) -> str:
    return pwd_context.hash(p)

def verify_password(p: str, h: str) -> bool:
    return pwd_context.verify(p, h)

# MongoDB
client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]

# ================= APP =================

app = FastAPI()

# ✅ FIXED CORS (THIS SOLVES ALL CORS ERRORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")

# ================= MODELS =================

class UserRegister(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    username: str
    role: str
    created_at: str

class LoginResponse(BaseModel):
    user: UserResponse
    token: str

class TripCreate(BaseModel):
    destination: str
    start_date: str
    end_date: str
    total_days: int
    budget: float
    pace: str

class TripResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    destination: str
    start_date: str
    end_date: str
    total_days: int
    budget: float
    pace: str
    created_at: str

class AdminStats(BaseModel):
    total_users: int
    total_trips: int
    avg_budget: float

class FeedbackResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    feedback_text: str
    created_at: str

# ================= ADMIN INIT =================

async def init_admin_user():
    await db.users.delete_many({"username": "admin"})
    admin = {
        "id": str(uuid.uuid4()),
        "username": "admin",
        "password_hash": hash_password("admin123"),
        "role": "ADMIN",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin)
    logger.info("Admin user initialized")

# ================= AUTH =================

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user: UserRegister):
    if await db.users.find_one({"username": user.username}):
        raise HTTPException(status_code=400, detail="Username already exists")

    doc = {
        "id": str(uuid.uuid4()),
        "username": user.username,
        "password_hash": hash_password(user.password),
        "role": "USER",
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    await db.users.insert_one(doc)
    return UserResponse(**doc)

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(creds: UserLogin):
    user = await db.users.find_one({"username": creds.username}, {"_id": 0})
    if not user or not verify_password(creds.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return LoginResponse(
        user=UserResponse(**user),
        token=user["id"]
    )

# ================= TRIPS =================

@api_router.post("/trips", response_model=TripResponse)
async def create_trip(trip: TripCreate, user_id: str):
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "destination": trip.destination,
        "start_date": trip.start_date,
        "end_date": trip.end_date,
        "total_days": trip.total_days,
        "budget": trip.budget,
        "pace": trip.pace,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.trips.insert_one(doc)
    return TripResponse(**doc)

@api_router.get("/trips/user/{user_id}", response_model=List[TripResponse])
async def get_user_trips(user_id: str):
    trips = await db.trips.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return trips

# ================= ADMIN =================

@api_router.get("/admin/stats", response_model=AdminStats)
async def admin_stats():
    users = await db.users.count_documents({"role": "USER"})
    trips = await db.trips.count_documents({})
    trip_docs = await db.trips.find({}, {"budget": 1, "_id": 0}).to_list(1000)
    avg_budget = round(sum(t["budget"] for t in trip_docs) / len(trip_docs), 2) if trip_docs else 0

    return AdminStats(
        total_users=users,
        total_trips=trips,
        avg_budget=avg_budget
    )

@api_router.get("/admin/users", response_model=List[UserResponse])
async def admin_users():
    users = await db.users.find({"role": "USER"}, {"_id": 0}).to_list(1000)
    return users

@api_router.get("/admin/trips", response_model=List[TripResponse])
async def admin_trips():
    trips = await db.trips.find({}, {"_id": 0}).to_list(1000)
    return trips

@api_router.get("/admin/feedback", response_model=List[FeedbackResponse])
async def admin_feedback():
    feedback = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    return feedback

# ================= ROOT =================

@api_router.get("/")
async def root():
    return {"message": "TripSense API running"}

app.include_router(api_router)

# ================= STARTUP =================

@app.on_event("startup")
async def startup():
    await init_admin_user()
    logger.info("TripSense API started")

@app.on_event("shutdown")
async def shutdown():
    client.close()
