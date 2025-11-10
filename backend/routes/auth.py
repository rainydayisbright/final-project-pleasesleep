from fastapi import APIRouter, HTTPException, Response, Depends, Cookie
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from datetime import datetime, timedelta
from typing import Optional
import database
from bson import ObjectId

router = APIRouter()

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Models
class UserRegister(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AdminRegister(BaseModel):
    email: EmailStr
    name: str
    password: str
    admin_secret: str  # Secret key เพื่อยืนยันว่าเป็น admin จริง

# Helper functions
def hash_password(password: str) -> str:
    trimmed_password = password.encode("utf-8")[:72].decode("utf-8", "ignore")
    return pwd_context.hash(trimmed_password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    trimmed_password = plain_password.encode("utf-8")[:72].decode("utf-8", "ignore")
    return pwd_context.verify(trimmed_password, hashed_password)

def create_session_token() -> str:
    import secrets
    return secrets.token_urlsafe(32)

async def get_current_user(session_token: Optional[str] = Cookie(None)):
    """Get current user from session token"""
    if not session_token:
        return None
    
    try:
        sessions_collection = database.users_db.sessions
        users_collection = database.users_db.users
        
        session = await sessions_collection.find_one({"token": session_token})
        if not session:
            return None
        
        # Check if session expired
        if session["expires_at"] < datetime.utcnow():
            await sessions_collection.delete_one({"_id": session["_id"]})
            return None
        
        user = await users_collection.find_one({"_id": session["user_id"]})
        if not user:
            return None
        
        return {
            "_id": str(user["_id"]),
            "email": user["email"],
            "name": user["name"],
            "role": user.get("role", "user")
        }
    except Exception as e:
        print(f"Get current user error: {e}")
        return None

async def require_admin(session_token: Optional[str] = Cookie(None)):
    """Require admin role"""
    user = await get_current_user(session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return user

@router.post("/register")
async def register(user: UserRegister, response: Response):
    """Register new user"""
    try:
        users_collection = database.users_db.users
        sessions_collection = database.users_db.sessions
        
        # Check if user exists
        existing_user = await users_collection.find_one({"email": user.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Hash password
        hashed_password = hash_password(user.password)
        
        # Create user
        user_dict = {
            "email": user.email,
            "name": user.name,
            "password": hashed_password,
            "role": "user",  # Default role
            "created_at": datetime.utcnow()
        }
        
        result = await users_collection.insert_one(user_dict)
        
        # Create session
        session_token = create_session_token()
        session = {
            "user_id": result.inserted_id,
            "token": session_token,
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(days=30)
        }
        
        await sessions_collection.insert_one(session)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            max_age=30 * 24 * 60 * 60,
            samesite="lax"
        )
        
        return {
            "message": "User registered successfully",
            "user": {
                "_id": str(result.inserted_id),
                "email": user.email,
                "name": user.name,
                "role": "user"
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.post("/admin/register")
async def register_admin(admin: AdminRegister, response: Response):
    """Register new admin (requires secret key)"""
    try:
        # ตรวจสอบ admin secret key (ควรเก็บใน environment variable)
        ADMIN_SECRET = "your-super-secret-admin-key-2024"  # เปลี่ยนเป็น env variable
        
        if admin.admin_secret != ADMIN_SECRET:
            raise HTTPException(status_code=403, detail="Invalid admin secret key")
        
        users_collection = database.users_db.users
        sessions_collection = database.users_db.sessions
        
        # Check if user exists
        existing_user = await users_collection.find_one({"email": admin.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Hash password
        hashed_password = hash_password(admin.password)
        
        # Create admin user
        user_dict = {
            "email": admin.email,
            "name": admin.name,
            "password": hashed_password,
            "role": "admin",
            "created_at": datetime.utcnow()
        }
        
        result = await users_collection.insert_one(user_dict)
        
        # Create session
        session_token = create_session_token()
        session = {
            "user_id": result.inserted_id,
            "token": session_token,
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(days=30)
        }
        
        await sessions_collection.insert_one(session)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            max_age=30 * 24 * 60 * 60,
            samesite="lax"
        )
        
        return {
            "message": "Admin registered successfully",
            "user": {
                "_id": str(result.inserted_id),
                "email": admin.email,
                "name": admin.name,
                "role": "admin"
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Admin registration error: {e}")
        raise HTTPException(status_code=500, detail=f"Admin registration failed: {str(e)}")

@router.post("/login")
async def login(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends()
):
    """Login user or admin"""
    try:
        users_collection = database.users_db.users
        sessions_collection = database.users_db.sessions
        
        # Find user
        user = await users_collection.find_one({"email": form_data.username})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Verify password
        if not verify_password(form_data.password, user["password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Create session
        session_token = create_session_token()
        session = {
            "user_id": user["_id"],
            "token": session_token,
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(days=30)
        }
        
        await sessions_collection.insert_one(session)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            max_age=30 * 24 * 60 * 60,
            samesite="lax"
        )
        
        return {
            "message": "Login successful",
            "user": {
                "_id": str(user["_id"]),
                "email": user["email"],
                "name": user["name"],
                "role": user.get("role", "user")
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {e}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@router.post("/logout")
async def logout(response: Response, session_token: Optional[str] = Cookie(None)):
    """Logout user"""
    if session_token:
        try:
            sessions_collection = database.users_db.sessions
            await sessions_collection.delete_one({"token": session_token})
        except Exception as e:
            print(f"Logout error: {e}")
    
    response.delete_cookie(key="session_token")
    return {"message": "Logged out successfully"}

@router.get("/me")
async def get_me(session_token: Optional[str] = Cookie(None)):
    """Get current user info"""
    user = await get_current_user(session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    return {"user": user}