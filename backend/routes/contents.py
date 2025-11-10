# routes/contents.py
from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional
from datetime import datetime
from bson import ObjectId
from pydantic import BaseModel
from utils.auth import get_current_user_required
import database

router = APIRouter()

class ContentCreate(BaseModel):
    title: str
    description: str
    audio_link: str
    image_url: Optional[str] = None
    content_type: str  # 'fairy_tales', 'articles', etc.

@router.get("")
async def get_contents(type: Optional[str] = Query(None)):
    """
    Get contents
    - type=None → ดึงทั้งหมด
    - type=fairy_tales → ดึงเฉพาะนิทาน
    - type=articles → ดึงเฉพาะบทความ
    """
    try:
        if type:
            # ดึงเฉพาะ type ที่ระบุ
            collection = database.get_content_collection(type)
            contents = []
            
            async for content in collection.find():
                content["_id"] = str(content["_id"])
                if "created_by" in content:
                    content["created_by"] = str(content["created_by"])
                
                # เพิ่ม type field
                content["type"] = type
                
                # เพิ่ม description ถ้ายังไม่มี
                if "description" not in content and "text" in content:
                    content["description"] = content["text"][:150] + "..."
                
                # เพิ่ม image_url ถ้ามี img_link
                if "image_url" not in content and "img_link" in content:
                    content["image_url"] = content["img_link"]
                
                contents.append(content)
            
            print(f"✅ Found {len(contents)} contents for type={type}")
            return contents
        else:
            # ดึงทั้งหมด
            all_contents = []
            content_types = ['fairy_tales', 'articles']
            
            for content_type in content_types:
                try:
                    collection = database.get_content_collection(content_type)
                    
                    async for content in collection.find():
                        content["_id"] = str(content["_id"])
                        if "created_by" in content:
                            content["created_by"] = str(content["created_by"])
                        
                        # เพิ่ม type field
                        content["type"] = content_type
                        
                        # เพิ่ม description ถ้ายังไม่มี
                        if "description" not in content and "text" in content:
                            content["description"] = content["text"][:150] + "..."
                        
                        # เพิ่ม image_url ถ้ามี img_link
                        if "image_url" not in content and "img_link" in content:
                            content["image_url"] = content["img_link"]
                        
                        all_contents.append(content)
                        
                except Exception as e:
                    print(f"⚠️ Error loading {content_type}: {str(e)}")
                    continue
            
            print(f"✅ Found {len(all_contents)} total contents")
            return all_contents
            
    except Exception as e:
        print(f"❌ Error in get_contents: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("")
async def create_content(
    content: ContentCreate,
    current_user = Depends(get_current_user_required)
):
    """Create new content"""
    collection = database.get_content_collection(content.content_type)
    
    content_dict = content.dict()
    content_dict["created_at"] = datetime.utcnow()
    content_dict["created_by"] = current_user["_id"]
    content_dict["type"] = content.content_type
    
    result = await collection.insert_one(content_dict)
    content_dict["_id"] = str(result.inserted_id)
    
    return content_dict

@router.get("/{content_id}")
async def get_content(content_id: str, type: str = Query("fairy_tales")):
    """Get single content by ID"""
    collection = database.get_content_collection(type)
    
    try:
        content = await collection.find_one({"_id": ObjectId(content_id)})
        if not content:
            raise HTTPException(status_code=404, detail="Content not found")
        
        content["_id"] = str(content["_id"])
        if "created_by" in content:
            content["created_by"] = str(content["created_by"])
        
        return content
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid content ID")

@router.delete("/{content_id}")
async def delete_content(
    content_id: str,
    type: str = Query("fairy_tales"),
    current_user = Depends(get_current_user_required)
):
    """Delete content"""
    collection = database.get_content_collection(type)
    
    try:
        result = await collection.delete_one({
            "_id": ObjectId(content_id),
            "created_by": current_user["_id"]
        })
        
        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404, 
                detail="Content not found or unauthorized"
            )
        
        return {"message": "Content deleted successfully"}
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid content ID")