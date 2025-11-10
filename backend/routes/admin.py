from fastapi import APIRouter, HTTPException, Depends, Cookie
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import database
from bson import ObjectId
from routes.auth import require_admin

router = APIRouter()

# Models
class ContentCreate(BaseModel):
    title: str
    description: str
    type: str  # 'fairy_tales' or 'articles'
    audio_link: str
    image_url: str

class ContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    audio_link: Optional[str] = None
    image_url: Optional[str] = None

# Dashboard Stats
@router.get("/stats")
async def get_dashboard_stats(admin_user = Depends(require_admin)):
    """Get dashboard statistics"""
    try:
        contents_collection = database.content_db.contents
        users_collection = database.users_db.users
        
        # Count contents
        total_contents = await contents_collection.count_documents({})
        fairy_tales_count = await contents_collection.count_documents({"type": "fairy_tales"})
        articles_count = await contents_collection.count_documents({"type": "articles"})
        
        # Count users
        total_users = await users_collection.count_documents({"role": "user"})
        total_admins = await users_collection.count_documents({"role": "admin"})
        
        return {
            "total_contents": total_contents,
            "fairy_tales": fairy_tales_count,
            "articles": articles_count,
            "total_users": total_users,
            "total_admins": total_admins
        }
    except Exception as e:
        print(f"Stats error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get stats: {str(e)}")

# Content Management
@router.post("/contents")
async def create_content(content: ContentCreate, admin_user = Depends(require_admin)):
    """Create new content"""
    try:
        contents_collection = database.content_db.contents
        
        content_dict = {
            "title": content.title,
            "description": content.description,
            "type": content.type,
            "audio_link": content.audio_link,
            "image_url": content.image_url,
            "created_by": admin_user["_id"],
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = await contents_collection.insert_one(content_dict)
        
        return {
            "message": "Content created successfully",
            "content_id": str(result.inserted_id)
        }
    except Exception as e:
        print(f"Create content error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create content: {str(e)}")

@router.get("/contents")
async def get_all_contents_admin(admin_user = Depends(require_admin)):
    """Get all contents with full details"""
    try:
        contents_collection = database.content_db.contents
        
        contents_cursor = contents_collection.find({})
        contents = await contents_cursor.to_list(length=None)
        
        for content in contents:
            content["_id"] = str(content["_id"])
            if "created_by" in content:
                content["created_by"] = str(content["created_by"])
        
        return contents
    except Exception as e:
        print(f"Get contents error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get contents: {str(e)}")

@router.put("/contents/{content_id}")
async def update_content(
    content_id: str,
    content_update: ContentUpdate,
    admin_user = Depends(require_admin)
):
    """Update content"""
    try:
        contents_collection = database.content_db.contents
        
        # Build update dict (only include non-None values)
        update_dict = {k: v for k, v in content_update.dict().items() if v is not None}
        
        if not update_dict:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        update_dict["updated_at"] = datetime.utcnow()
        
        result = await contents_collection.update_one(
            {"_id": ObjectId(content_id)},
            {"$set": update_dict}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Content not found")
        
        return {"message": "Content updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Update content error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update content: {str(e)}")

@router.delete("/contents/{content_id}")
async def delete_content(content_id: str, admin_user = Depends(require_admin)):
    """Delete content"""
    try:
        contents_collection = database.content_db.contents
        
        result = await contents_collection.delete_one({"_id": ObjectId(content_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Content not found")
        
        return {"message": "Content deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Delete content error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete content: {str(e)}")

# User Management
@router.get("/users")
async def get_all_users(admin_user = Depends(require_admin)):
    """Get all users"""
    try:
        users_collection = database.users_db.users
        
        users_cursor = users_collection.find({"role": "user"})
        users = await users_cursor.to_list(length=None)
        
        for user in users:
            user["_id"] = str(user["_id"])
            user.pop("password", None)  # Remove password from response
        
        return users
    except Exception as e:
        print(f"Get users error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get users: {str(e)}")

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin_user = Depends(require_admin)):
    """Delete user"""
    try:
        users_collection = database.users_db.users
        sessions_collection = database.users_db.sessions
        
        # Don't allow deleting admins
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        if user and user.get("role") == "admin":
            raise HTTPException(status_code=403, detail="Cannot delete admin users")
        
        # Delete user sessions
        await sessions_collection.delete_many({"user_id": ObjectId(user_id)})
        
        # Delete user
        result = await users_collection.delete_one({"_id": ObjectId(user_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="User not found")
        
        return {"message": "User deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Delete user error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete user: {str(e)}")