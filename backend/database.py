# backend/database.py

import os
import motor.motor_asyncio
from pymongo.errors import PyMongoError

MONGO_URL = os.getenv("DB_URL", "mongodb://root:root@mongodb:27017/?authSource=admin")
USERS_DB = os.getenv("USERS_DB", "users_db")
CONTENTS_DB = os.getenv("CONTENTS_DB", "contents_db")

client = None
users_db = None
contents_db = None

async def connect_to_database():
    global client, users_db, contents_db
    try:
        print(f"🔄 Connecting to MongoDB at {MONGO_URL}...")
        client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
        await client.admin.command("ping")
        print("✅ Connected to MongoDB successfully! Database:", USERS_DB, "/", CONTENTS_DB)
        
        users_db = client[USERS_DB]
        contents_db = client[CONTENTS_DB]

        # ✅ Create indexes safely (skip if unauthorized)
        try:
            await users_db.users.create_index("email", unique=True)
            # แก้: สร้าง index ใน fairy_tales และ articles แทน
            await contents_db.fairy_tales.create_index("title")
            await contents_db.articles.create_index("title")
            print("✅ Created indexes for fairy_tales and articles")
        except PyMongoError as e:
            print(f"⚠️ Warning creating indexes: {e}")
        
    except Exception as e:
        print("❌ Error connecting to MongoDB:", e)
        raise e


async def close_database_connection():
    global client
    if client:
        client.close()
        print("✅ Closed MongoDB connection")


# ------------------------------------------------------
# 📦 Helper function for getting specific collections
# ------------------------------------------------------
def get_content_collection(content_type: str):
    """
    Return a collection object for the given content type.
    Examples: 'fairy_tales', 'articles'
    """
    if contents_db is None:
        raise ValueError("Database connection not initialized")
    
    return contents_db[content_type]