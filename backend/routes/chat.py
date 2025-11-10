# from fastapi import APIRouter, HTTPException, Depends
# from pydantic import BaseModel
# import requests
# from motor.motor_asyncio import AsyncIOMotorClient
# import os

# router = APIRouter(prefix="/api/chat", tags=["chat"])

# # MongoDB connection
# MONGO_URL = os.getenv("DB_URL", "mongodb://root:root@mongodb:27017/?authSource=admin")
# CONTENTS_DB = os.getenv("CONTENTS_DB", "contents_db")

# client = AsyncIOMotorClient(MONGO_URL)
# db = client[CONTENTS_DB]

# # n8n webhook URL
# N8N_WEBHOOK_URL = "http://n8n:5678/webhook/chat"

# class ChatRequest(BaseModel):
#     content_id: str
#     message: str

# class ChatResponse(BaseModel):
#     response: str

# @router.post("/message", response_model=ChatResponse)
# async def chat_with_content(request: ChatRequest):
#     """Send chat message to n8n for processing with Gemini"""
#     try:
#         # 1. ดึงข้อมูล content จาก MongoDB
#         content = await db.fairy_tails.find_one({"_id": request.content_id})
        
#         if not content:
#             raise HTTPException(status_code=404, detail="Content not found")
        
#         # 2. เตรียมข้อมูลส่งไป n8n
#         payload = {
#             "content_id": request.content_id,
#             "content_title": content.get("title", ""),
#             "content_description": content.get("description", ""),
#             "content_full_text": content.get("full_text", ""),  # ถ้ามี
#             "user_message": request.message
#         }
        
#         # 3. ส่งไป n8n webhook
#         response = requests.post(
#             N8N_WEBHOOK_URL,
#             json=payload,
#             timeout=30
#         )
        
#         if response.status_code != 200:
#             raise HTTPException(
#                 status_code=500, 
#                 detail="Failed to get response from AI"
#             )
        
#         result = response.json()
        
#         return ChatResponse(response=result.get("response", "ขออภัยค่ะ ไม่สามารถตอบกลับได้ในขณะนี้"))
        
#     except requests.exceptions.Timeout:
#         raise HTTPException(status_code=504, detail="AI response timeout")
#     except requests.exceptions.RequestException as e:
#         raise HTTPException(status_code=500, detail=f"Error connecting to AI: {str(e)}")
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))