# routes/audio.py
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
import httpx

router = APIRouter()

@router.get("/stream")
async def stream_audio(file_id: str, request: Request):
    """Stream audio from Google Drive with range support"""
    try:
        # Google Drive direct download URL
        download_url = f"https://drive.google.com/uc?export=download&id={file_id}&confirm=t"
        
        # Get range header from request
        range_header = request.headers.get("range")
        
        headers = {}
        if range_header:
            headers["Range"] = range_header
        
        async with httpx.AsyncClient(follow_redirects=True, timeout=60.0) as client:
            response = await client.get(download_url, headers=headers)
            
            if response.status_code not in [200, 206]:
                raise HTTPException(status_code=404, detail="Audio file not found")
            
            # Prepare response headers
            response_headers = {
                "Accept-Ranges": "bytes",
                "Content-Type": response.headers.get("content-type", "audio/mpeg"),
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, OPTIONS",
                "Access-Control-Allow-Headers": "Range, Content-Type",
            }
            
            # Add content-range if present
            if "content-range" in response.headers:
                response_headers["Content-Range"] = response.headers["content-range"]
            
            if "content-length" in response.headers:
                response_headers["Content-Length"] = response.headers["content-length"]
            
            return StreamingResponse(
                iter([response.content]),
                status_code=response.status_code,
                headers=response_headers,
                media_type="audio/mpeg"
            )
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error streaming audio: {e}")
        raise HTTPException(status_code=500, detail=f"Error streaming audio: {str(e)}")