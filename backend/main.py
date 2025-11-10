# main.py
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, contents, chat, audio, admin
import database
import httpx

app = FastAPI(title="PleaseSleep API")

# ⭐ เพิ่ม CORS - ต้องอยู่ก่อน include_router
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Database connection
@app.on_event("startup")
async def startup_db_client():
    await database.connect_to_database()

@app.on_event("shutdown")
async def shutdown_db_client():
    await database.close_database_connection()

# Routes
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(contents.router, prefix="/api/contents", tags=["contents"])
# app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(audio.router, prefix="/api/audio", tags=["audio"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])

@app.get("/")
async def root():
    return {"message": "PleaseSleep API is running"}

# ⭐ เพิ่ม Image Proxy Endpoint
@app.get("/api/image/proxy")
async def proxy_image(file_id: str):
    """
    Proxy Google Drive images to avoid CORS issues
    Example: /api/image/proxy?file_id=11qqsPeQ-QcCJep89M6fkyUBXciqVR4wS
    """
    try:
        # ลอง URL หลายแบบ
        urls = [
            f"https://lh3.googleusercontent.com/d/{file_id}=w1000",
            f"https://drive.google.com/thumbnail?id={file_id}&sz=w1000",
            f"https://drive.google.com/uc?export=view&id={file_id}"
        ]
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            for url in urls:
                try:
                    response = await client.get(url)
                    if response.status_code == 200:
                        return Response(
                            content=response.content,
                            media_type=response.headers.get("content-type", "image/jpeg"),
                            headers={
                                "Cache-Control": "public, max-age=86400",
                                "Access-Control-Allow-Origin": "*"
                            }
                        )
                except Exception as e:
                    print(f"Failed to fetch from {url}: {e}")
                    continue
        
        # ถ้าทุก URL ล้มเหลว ส่ง SVG fallback
        svg_content = '''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
            <rect width="400" height="300" fill="#334155"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
                  font-family="Arial" font-size="24" fill="#94a3b8">PleaseSleep</text>
        </svg>'''
        
        return Response(
            content=svg_content,
            media_type="image/svg+xml",
            headers={
                "Cache-Control": "public, max-age=3600"
            }
        )
        
    except Exception as e:
        print(f"Error in proxy_image: {e}")
        # ส่ง SVG fallback กรณี error
        svg_content = '''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
            <rect width="400" height="300" fill="#334155"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
                  font-family="Arial" font-size="24" fill="#94a3b8">PleaseSleep</text>
        </svg>'''
        
        return Response(
            content=svg_content,
            media_type="image/svg+xml"
        )