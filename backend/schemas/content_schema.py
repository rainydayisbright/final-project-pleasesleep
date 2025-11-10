from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ContentBase(BaseModel):
    title: str
    description: str
    audio_link: str
    image_url: Optional[str] = None
    category: str  # 'story' or 'article'
    content_type: str  # 'fairy_tails', 'meditation', etc.

class ContentCreate(ContentBase):
    pass

class ContentInDB(ContentBase):
    id: str
    created_at: datetime
    created_by: Optional[str] = None
    
    class Config:
        from_attributes = True

