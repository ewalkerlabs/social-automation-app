from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
import os
import logging
from pathlib import Path
import uuid
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
import fal_client


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 43200  # 30 days

# LLM Configuration
EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

# fal.ai Configuration
FAL_KEY = os.environ.get('FAL_KEY', '')
os.environ["FAL_KEY"] = FAL_KEY  # Set for fal_client


# ===== MODELS =====

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class SocialAccount(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    platform: str  # twitter, instagram
    account_name: str
    account_username: str
    followers_count: int = 0
    following_count: int = 0
    posts_count: int = 0
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SocialAccountCreate(BaseModel):
    platform: str
    account_name: str
    account_username: str


class Post(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    account_id: str
    platform: str
    content: str
    media_urls: List[str] = []
    post_type: str  # tweet, instagram_post
    is_scheduled: bool = False
    scheduled_for: Optional[datetime] = None
    is_posted: bool = False
    posted_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PostCreate(BaseModel):
    account_id: str
    platform: str
    content: str
    media_urls: List[str] = []
    is_scheduled: bool = False
    scheduled_for: Optional[datetime] = None


class AIContentRequest(BaseModel):
    prompt: str
    platform: str
    max_length: int = 280


class AutomationTask(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    account_id: str
    platform: str
    task_type: str  # follow, unfollow, like, comment, retweet
    target_criteria: dict  # keywords, hashtags, users, etc.
    is_active: bool = True
    run_frequency: str  # hourly, daily, custom
    last_run: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AutomationTaskCreate(BaseModel):
    account_id: str
    platform: str
    task_type: str
    target_criteria: dict
    run_frequency: str = "daily"


class ActivityLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    account_id: str
    platform: str
    action_type: str  # followed, unfollowed, liked, posted, etc.
    target: str
    success: bool = True
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BlacklistItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    platform: str
    username: str
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BlacklistCreate(BaseModel):
    platform: str
    username: str
    reason: Optional[str] = None


class WhitelistItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    platform: str
    username: str
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WhitelistCreate(BaseModel):
    platform: str
    username: str
    reason: Optional[str] = None


# ===== AI IMAGE GENERATION MODELS =====

class ImageGenerateRequest(BaseModel):
    prompt: str
    aspect_ratio: str = "1:1"  # 1:1, 9:16, 16:9
    ai_model: str = "openai"  # openai, gemini, fal


class ImageEditRequest(BaseModel):
    prompt: str
    reference_image: str  # Base64 encoded image
    aspect_ratio: str = "1:1"
    ai_model: str = "gemini"  # gemini supports image editing better, fal also supported


class MediaLibraryItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    image_base64: str
    prompt: str
    ai_model: str
    aspect_ratio: str
    is_edited: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ===== AUTOPILOT PERSONA MODELS =====

class PersonaPhoto(BaseModel):
    id: str
    data: str
    name: str


class AutopilotPersona(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    # Influencer Type
    influencerType: str = ""
    customType: str = ""
    # Content Style
    contentStyles: List[str] = []
    # Goals
    primaryGoal: str = ""
    secondaryGoals: List[str] = []
    # Voice & Tone
    voiceTone: str = ""
    personalityTraits: List[str] = []
    # DM Style
    dmStyle: str = ""
    dmGreeting: str = ""
    dmSignature: str = ""
    # Base Photos (stored as references, not full base64)
    basePhotos: List[dict] = []
    # Profile Details
    displayName: str = ""
    tagline: str = ""
    bio: str = ""
    # Status
    isComplete: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PersonaCreateUpdate(BaseModel):
    influencerType: str = ""
    customType: str = ""
    contentStyles: List[str] = []
    primaryGoal: str = ""
    secondaryGoals: List[str] = []
    voiceTone: str = ""
    personalityTraits: List[str] = []
    dmStyle: str = ""
    dmGreeting: str = ""
    dmSignature: str = ""
    basePhotos: List[dict] = []
    displayName: str = ""
    tagline: str = ""
    bio: str = ""
    selectedAutomations: List[str] = []  # IDs of automations this persona controls
    isActive: bool = True
    isComplete: bool = False


# ===== AUTH UTILITIES =====

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password):
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# ===== AUTH ROUTES =====

@api_router.post("/auth/register", response_model=Token)
async def register(user_create: UserCreate):
    existing_user = await db.users.find_one({"email": user_create.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash = get_password_hash(user_create.password)
    user = User(email=user_create.email, password_hash=password_hash)
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    access_token = create_access_token(data={"sub": user.id})
    return {"access_token": access_token, "token_type": "bearer"}


@api_router.post("/auth/login", response_model=Token)
async def login(user_login: UserLogin):
    user = await db.users.find_one({"email": user_login.email}, {"_id": 0})
    if not user or not verify_password(user_login.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    return {"access_token": access_token, "token_type": "bearer"}


# ===== SOCIAL ACCOUNTS ROUTES =====

@api_router.get("/accounts", response_model=List[SocialAccount])
async def get_accounts(current_user: dict = Depends(get_current_user)):
    accounts = await db.social_accounts.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    for account in accounts:
        if isinstance(account.get('created_at'), str):
            account['created_at'] = datetime.fromisoformat(account['created_at'])
    return accounts


@api_router.post("/accounts", response_model=SocialAccount)
async def create_account(account_create: SocialAccountCreate, current_user: dict = Depends(get_current_user)):
    # Simulate account stats for MVP
    import random
    account = SocialAccount(
        user_id=current_user["id"],
        platform=account_create.platform,
        account_name=account_create.account_name,
        account_username=account_create.account_username,
        followers_count=random.randint(100, 5000),
        following_count=random.randint(50, 2000),
        posts_count=random.randint(10, 500)
    )
    
    account_dict = account.model_dump()
    account_dict['created_at'] = account_dict['created_at'].isoformat()
    await db.social_accounts.insert_one(account_dict)
    return account


@api_router.delete("/accounts/{account_id}")
async def delete_account(account_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.social_accounts.delete_one({"id": account_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Account not found")
    return {"message": "Account deleted successfully"}


# ===== AI CONTENT GENERATION =====

@api_router.post("/ai/generate-content")
async def generate_content(request: AIContentRequest, current_user: dict = Depends(get_current_user)):
    try:
        system_message = f"You are a social media content creator for {request.platform}. Create engaging, authentic content that resonates with audiences. Keep it concise and within {request.max_length} characters."
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"content-gen-{current_user['id']}",
            system_message=system_message
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=request.prompt)
        response = await chat.send_message(user_message)
        
        return {"content": response, "platform": request.platform}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Content generation failed: {str(e)}")


# ===== POSTS ROUTES =====

@api_router.get("/posts", response_model=List[Post])
async def get_posts(current_user: dict = Depends(get_current_user)):
    posts = await db.posts.find({"user_id": current_user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for post in posts:
        for date_field in ['created_at', 'scheduled_for', 'posted_at']:
            if post.get(date_field) and isinstance(post[date_field], str):
                post[date_field] = datetime.fromisoformat(post[date_field])
    return posts


@api_router.post("/posts", response_model=Post)
async def create_post(post_create: PostCreate, current_user: dict = Depends(get_current_user)):
    # Verify account belongs to user
    account = await db.social_accounts.find_one({"id": post_create.account_id, "user_id": current_user["id"]}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    post = Post(
        user_id=current_user["id"],
        account_id=post_create.account_id,
        platform=post_create.platform,
        content=post_create.content,
        media_urls=post_create.media_urls,
        post_type="tweet" if post_create.platform == "twitter" else "instagram_post",
        is_scheduled=post_create.is_scheduled,
        scheduled_for=post_create.scheduled_for,
        is_posted=not post_create.is_scheduled
    )
    
    if not post_create.is_scheduled:
        post.posted_at = datetime.now(timezone.utc)
    
    post_dict = post.model_dump()
    for date_field in ['created_at', 'scheduled_for', 'posted_at']:
        if post_dict.get(date_field):
            post_dict[date_field] = post_dict[date_field].isoformat()
    
    await db.posts.insert_one(post_dict)
    return post


@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.posts.delete_one({"id": post_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"message": "Post deleted successfully"}


# ===== AUTOMATION TASKS ROUTES =====

@api_router.get("/automation/tasks", response_model=List[AutomationTask])
async def get_automation_tasks(current_user: dict = Depends(get_current_user)):
    tasks = await db.automation_tasks.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    for task in tasks:
        for date_field in ['created_at', 'last_run']:
            if task.get(date_field) and isinstance(task[date_field], str):
                task[date_field] = datetime.fromisoformat(task[date_field])
    return tasks


@api_router.post("/automation/tasks", response_model=AutomationTask)
async def create_automation_task(task_create: AutomationTaskCreate, current_user: dict = Depends(get_current_user)):
    # Verify account belongs to user
    account = await db.social_accounts.find_one({"id": task_create.account_id, "user_id": current_user["id"]}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    task = AutomationTask(
        user_id=current_user["id"],
        account_id=task_create.account_id,
        platform=task_create.platform,
        task_type=task_create.task_type,
        target_criteria=task_create.target_criteria,
        run_frequency=task_create.run_frequency
    )
    
    task_dict = task.model_dump()
    for date_field in ['created_at', 'last_run']:
        if task_dict.get(date_field):
            task_dict[date_field] = task_dict[date_field].isoformat()
    
    await db.automation_tasks.insert_one(task_dict)
    return task


@api_router.patch("/automation/tasks/{task_id}/toggle")
async def toggle_automation_task(task_id: str, current_user: dict = Depends(get_current_user)):
    task = await db.automation_tasks.find_one({"id": task_id, "user_id": current_user["id"]}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    new_status = not task["is_active"]
    await db.automation_tasks.update_one(
        {"id": task_id},
        {"$set": {"is_active": new_status}}
    )
    return {"message": "Task updated", "is_active": new_status}


@api_router.delete("/automation/tasks/{task_id}")
async def delete_automation_task(task_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.automation_tasks.delete_one({"id": task_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}


# ===== ACTIVITY LOGS =====

@api_router.get("/activity", response_model=List[ActivityLog])
async def get_activity_logs(current_user: dict = Depends(get_current_user), limit: int = 50):
    logs = await db.activity_logs.find({"user_id": current_user["id"]}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    for log in logs:
        if isinstance(log.get('timestamp'), str):
            log['timestamp'] = datetime.fromisoformat(log['timestamp'])
    return logs


# ===== BLACKLIST/WHITELIST ROUTES =====

@api_router.get("/blacklist", response_model=List[BlacklistItem])
async def get_blacklist(current_user: dict = Depends(get_current_user)):
    items = await db.blacklist.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return items


@api_router.post("/blacklist", response_model=BlacklistItem)
async def add_to_blacklist(item_create: BlacklistCreate, current_user: dict = Depends(get_current_user)):
    item = BlacklistItem(
        user_id=current_user["id"],
        platform=item_create.platform,
        username=item_create.username,
        reason=item_create.reason
    )
    
    item_dict = item.model_dump()
    item_dict['created_at'] = item_dict['created_at'].isoformat()
    await db.blacklist.insert_one(item_dict)
    return item


@api_router.delete("/blacklist/{item_id}")
async def remove_from_blacklist(item_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.blacklist.delete_one({"id": item_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item removed from blacklist"}


@api_router.get("/whitelist", response_model=List[WhitelistItem])
async def get_whitelist(current_user: dict = Depends(get_current_user)):
    items = await db.whitelist.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return items


@api_router.post("/whitelist", response_model=WhitelistItem)
async def add_to_whitelist(item_create: WhitelistCreate, current_user: dict = Depends(get_current_user)):
    item = WhitelistItem(
        user_id=current_user["id"],
        platform=item_create.platform,
        username=item_create.username,
        reason=item_create.reason
    )
    
    item_dict = item.model_dump()
    item_dict['created_at'] = item_dict['created_at'].isoformat()
    await db.whitelist.insert_one(item_dict)
    return item


@api_router.delete("/whitelist/{item_id}")
async def remove_from_whitelist(item_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.whitelist.delete_one({"id": item_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item removed from whitelist"}


# ===== ANALYTICS =====

@api_router.get("/analytics/overview")
async def get_analytics_overview(current_user: dict = Depends(get_current_user)):
    # Get all user's accounts
    accounts = await db.social_accounts.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    
    # Aggregate stats
    total_followers = sum(acc.get("followers_count", 0) for acc in accounts)
    total_following = sum(acc.get("following_count", 0) for acc in accounts)
    total_posts = sum(acc.get("posts_count", 0) for acc in accounts)
    
    # Get automation tasks count
    automation_tasks = await db.automation_tasks.count_documents({"user_id": current_user["id"], "is_active": True})
    
    # Get scheduled posts count
    scheduled_posts = await db.posts.count_documents({"user_id": current_user["id"], "is_scheduled": True, "is_posted": False})
    
    return {
        "total_accounts": len(accounts),
        "total_followers": total_followers,
        "total_following": total_following,
        "total_posts": total_posts,
        "active_automations": automation_tasks,
        "scheduled_posts": scheduled_posts
    }


# ===== AI IMAGE GENERATION ROUTES =====

def get_image_dimensions(aspect_ratio: str) -> tuple:
    """Get width and height based on aspect ratio for OpenAI."""
    dimensions = {
        "1:1": (1024, 1024),
        "9:16": (1024, 1792),
        "16:9": (1792, 1024)
    }
    return dimensions.get(aspect_ratio, (1024, 1024))


@api_router.post("/ai/generate-image")
async def generate_image(request: ImageGenerateRequest, current_user: dict = Depends(get_current_user)):
    """Generate image from text prompt using selected AI model."""
    try:
        image_base64 = None
        
        if request.ai_model == "openai":
            # Use OpenAI GPT Image 1
            image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)
            width, height = get_image_dimensions(request.aspect_ratio)
            
            images = await image_gen.generate_images(
                prompt=request.prompt,
                model="gpt-image-1",
                number_of_images=1
            )
            
            if images and len(images) > 0:
                image_base64 = base64.b64encode(images[0]).decode('utf-8')
            else:
                raise HTTPException(status_code=500, detail="No image was generated")
                
        elif request.ai_model == "gemini":
            # Use Gemini Nano Banana
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=f"img-gen-{current_user['id']}-{uuid.uuid4()}",
                system_message="You are an AI image generator. Generate images based on user prompts."
            )
            chat.with_model("gemini", "gemini-2.5-flash-image-preview").with_params(modalities=["image", "text"])
            
            aspect_prompt = f"Create an image with aspect ratio {request.aspect_ratio}. "
            msg = UserMessage(text=aspect_prompt + request.prompt)
            
            text, images = await chat.send_message_multimodal_response(msg)
            
            if images and len(images) > 0:
                image_base64 = images[0]['data']
            else:
                raise HTTPException(status_code=500, detail="No image was generated by Gemini")
        
        elif request.ai_model == "fal":
            # Use fal.ai Realistic Vision - NSFW capable, best prompt adherence for photorealism
            if not FAL_KEY:
                raise HTTPException(status_code=500, detail="fal.ai API key not configured")
            
            # Map aspect ratios to fal.ai SDXL format
            fal_image_sizes = {
                "1:1": "square_hd",      # 1024x1024
                "9:16": "portrait_4_3",   # Better for full body portraits
                "16:9": "landscape_16_9"  # 1344x768
            }
            fal_size = fal_image_sizes.get(request.aspect_ratio, "square_hd")
            
            # Use fal.ai Realistic Vision - fine-tuned for photorealism with better prompt adherence
            handler = await fal_client.submit_async(
                "fal-ai/realistic-vision",
                arguments={
                    "prompt": request.prompt,
                    "negative_prompt": "cartoon, anime, illustration, drawing, painting, sketch, cgi, 3d render, blurry, deformed, ugly, bad anatomy, extra limbs, mutated hands, poorly drawn face, watermark, text, cropped, cut off, partial body",
                    "image_size": fal_size,
                    "num_inference_steps": 35,  # Higher for better quality
                    "guidance_scale": 8.5,  # Higher for better prompt adherence
                    "num_images": 1,
                    "enable_safety_checker": False,  # Allow NSFW
                    "format": "jpeg"
                }
            )
            
            result = await handler.get()
            
            if result and result.get("images") and len(result["images"]) > 0:
                image_url = result["images"][0]["url"]
                # Download image and convert to base64
                import httpx
                async with httpx.AsyncClient() as http_client:
                    img_response = await http_client.get(image_url)
                    if img_response.status_code == 200:
                        image_base64 = base64.b64encode(img_response.content).decode('utf-8')
                    else:
                        raise HTTPException(status_code=500, detail="Failed to download generated image")
            else:
                raise HTTPException(status_code=500, detail="No image was generated by fal.ai")
        else:
            raise HTTPException(status_code=400, detail="Invalid AI model selected")
        
        # Auto-save to media library
        media_item = MediaLibraryItem(
            user_id=current_user["id"],
            image_base64=image_base64,
            prompt=request.prompt,
            ai_model=request.ai_model,
            aspect_ratio=request.aspect_ratio,
            is_edited=False
        )
        
        media_dict = media_item.model_dump()
        media_dict['created_at'] = media_dict['created_at'].isoformat()
        await db.media_library.insert_one(media_dict)
        
        return {
            "success": True,
            "image_base64": image_base64,
            "media_id": media_item.id,
            "ai_model": request.ai_model
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Image generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")


@api_router.post("/ai/edit-image")
async def edit_image(request: ImageEditRequest, current_user: dict = Depends(get_current_user)):
    """Edit an existing image using AI based on text prompt."""
    try:
        image_base64 = None
        
        if request.ai_model == "gemini":
            # Gemini supports image editing with reference
            try:
                chat = LlmChat(
                    api_key=EMERGENT_LLM_KEY,
                    session_id=f"img-edit-{current_user['id']}-{uuid.uuid4()}",
                    system_message="You are an AI image editor. Modify images based on user instructions."
                )
                chat.with_model("gemini", "gemini-2.5-flash-image-preview").with_params(modalities=["image", "text"])
                
                # Clean the reference image - remove data URL prefix if present
                ref_image = request.reference_image
                if ref_image.startswith('data:'):
                    ref_image = ref_image.split(',')[1]
                
                # Create message with reference image
                msg = UserMessage(
                    text=f"Edit this image according to these instructions: {request.prompt}",
                    file_contents=[ImageContent(ref_image)]
                )
                
                text, images = await chat.send_message_multimodal_response(msg)
                
                if images and len(images) > 0:
                    image_base64 = images[0]['data']
                else:
                    raise HTTPException(status_code=500, detail="No edited image was generated by Gemini")
            except Exception as gemini_error:
                logger.warning(f"Gemini image editing failed: {str(gemini_error)}, falling back to text-to-image")
                # Fallback: generate a new image inspired by the prompt
                chat = LlmChat(
                    api_key=EMERGENT_LLM_KEY,
                    session_id=f"img-edit-fallback-{current_user['id']}-{uuid.uuid4()}",
                    system_message="You are an AI image generator."
                )
                chat.with_model("gemini", "gemini-2.5-flash-image-preview").with_params(modalities=["image", "text"])
                
                fallback_msg = UserMessage(
                    text=f"Create an image based on this description: {request.prompt}"
                )
                
                text, images = await chat.send_message_multimodal_response(fallback_msg)
                
                if images and len(images) > 0:
                    image_base64 = images[0]['data']
                else:
                    raise HTTPException(status_code=500, detail="Image generation failed")
                
        elif request.ai_model == "openai":
            # OpenAI doesn't support direct image editing with gpt-image-1 in this way
            # We'll generate a new image based on the description
            image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)
            
            enhanced_prompt = f"Based on a reference image, create: {request.prompt}"
            images = await image_gen.generate_images(
                prompt=enhanced_prompt,
                model="gpt-image-1",
                number_of_images=1
            )
            
            if images and len(images) > 0:
                image_base64 = base64.b64encode(images[0]).decode('utf-8')
            else:
                raise HTTPException(status_code=500, detail="No image was generated")
        
        elif request.ai_model == "fal":
            # fal.ai image-to-image editing - NSFW capable, photorealistic
            if not FAL_KEY:
                raise HTTPException(status_code=500, detail="fal.ai API key not configured")
            
            # Clean the reference image
            ref_image = request.reference_image
            if ref_image.startswith('data:'):
                ref_image = ref_image.split(',')[1]
            
            # Use fal.ai Realistic Vision image-to-image
            handler = await fal_client.submit_async(
                "fal-ai/realistic-vision/image-to-image",
                arguments={
                    "prompt": request.prompt,
                    "negative_prompt": "cartoon, anime, illustration, drawing, blurry, deformed, ugly, bad anatomy, cropped, cut off, partial body",
                    "image_url": f"data:image/png;base64,{ref_image}",
                    "strength": 0.7,  # How much to transform
                    "num_inference_steps": 35,
                    "guidance_scale": 8.5,
                    "num_images": 1,
                    "enable_safety_checker": False,
                    "format": "jpeg"
                }
            )
            
            result = await handler.get()
            
            if result and result.get("images") and len(result["images"]) > 0:
                image_url = result["images"][0]["url"]
                # Download image and convert to base64
                import httpx
                async with httpx.AsyncClient() as http_client:
                    img_response = await http_client.get(image_url)
                    if img_response.status_code == 200:
                        image_base64 = base64.b64encode(img_response.content).decode('utf-8')
                    else:
                        raise HTTPException(status_code=500, detail="Failed to download edited image")
            else:
                raise HTTPException(status_code=500, detail="No image was generated by fal.ai")
        else:
            raise HTTPException(status_code=400, detail="Invalid AI model selected")
        
        # Auto-save to media library
        media_item = MediaLibraryItem(
            user_id=current_user["id"],
            image_base64=image_base64,
            prompt=request.prompt,
            ai_model=request.ai_model,
            aspect_ratio=request.aspect_ratio,
            is_edited=True
        )
        
        media_dict = media_item.model_dump()
        media_dict['created_at'] = media_dict['created_at'].isoformat()
        await db.media_library.insert_one(media_dict)
        
        return {
            "success": True,
            "image_base64": image_base64,
            "media_id": media_item.id,
            "ai_model": request.ai_model
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Image editing failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Image editing failed: {str(e)}")


# ===== MEDIA LIBRARY ROUTES =====

@api_router.get("/media-library")
async def get_media_library(current_user: dict = Depends(get_current_user), limit: int = 50, include_thumbnails: bool = False):
    """Get user's saved media library items."""
    if include_thumbnails:
        # Include full base64 for thumbnail display
        items = await db.media_library.find(
            {"user_id": current_user["id"]}, 
            {"_id": 0}
        ).sort("created_at", -1).limit(limit).to_list(limit)
    else:
        # Exclude base64 for faster listing
        items = await db.media_library.find(
            {"user_id": current_user["id"]}, 
            {"_id": 0, "image_base64": 0}
        ).sort("created_at", -1).limit(limit).to_list(limit)
    
    for item in items:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    return items


@api_router.get("/media-library/{media_id}")
async def get_media_item(media_id: str, current_user: dict = Depends(get_current_user)):
    """Get a specific media item with full base64 data."""
    item = await db.media_library.find_one(
        {"id": media_id, "user_id": current_user["id"]}, 
        {"_id": 0}
    )
    
    if not item:
        raise HTTPException(status_code=404, detail="Media item not found")
    
    if isinstance(item.get('created_at'), str):
        item['created_at'] = datetime.fromisoformat(item['created_at'])
    return item


@api_router.delete("/media-library/{media_id}")
async def delete_media_item(media_id: str, current_user: dict = Depends(get_current_user)):
    """Delete a media item from library."""
    result = await db.media_library.delete_one({"id": media_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Media item not found")
    return {"message": "Media item deleted successfully"}


# ===== AUTOPILOT PERSONA ROUTES =====

@api_router.get("/autopilot/personas")
async def get_all_personas(current_user: dict = Depends(get_current_user)):
    """Get all user's autopilot personas."""
    personas = await db.autopilot_personas.find(
        {"user_id": current_user["id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return personas


@api_router.get("/autopilot/personas/{persona_id}")
async def get_persona_by_id(persona_id: str, current_user: dict = Depends(get_current_user)):
    """Get a specific autopilot persona."""
    persona = await db.autopilot_personas.find_one(
        {"id": persona_id, "user_id": current_user["id"]},
        {"_id": 0}
    )
    
    if not persona:
        raise HTTPException(status_code=404, detail="Persona not found")
    
    return persona


@api_router.post("/autopilot/personas")
async def create_persona(persona_data: PersonaCreateUpdate, current_user: dict = Depends(get_current_user)):
    """Create a new autopilot persona."""
    persona_dict = persona_data.model_dump()
    persona_dict["id"] = str(uuid.uuid4())
    persona_dict["user_id"] = current_user["id"]
    persona_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    persona_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    persona_dict["isActive"] = True
    
    await db.autopilot_personas.insert_one(persona_dict)
    
    return {"message": "Persona created successfully", "id": persona_dict["id"]}


@api_router.put("/autopilot/personas/{persona_id}")
async def update_persona(persona_id: str, persona_data: PersonaCreateUpdate, current_user: dict = Depends(get_current_user)):
    """Update an existing autopilot persona."""
    existing = await db.autopilot_personas.find_one({"id": persona_id, "user_id": current_user["id"]})
    
    if not existing:
        raise HTTPException(status_code=404, detail="Persona not found")
    
    persona_dict = persona_data.model_dump()
    persona_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.autopilot_personas.update_one(
        {"id": persona_id, "user_id": current_user["id"]},
        {"$set": persona_dict}
    )
    
    return {"message": "Persona updated successfully", "id": persona_id}


@api_router.patch("/autopilot/personas/{persona_id}/toggle")
async def toggle_persona_active(persona_id: str, current_user: dict = Depends(get_current_user)):
    """Toggle a persona's active status."""
    existing = await db.autopilot_personas.find_one({"id": persona_id, "user_id": current_user["id"]})
    
    if not existing:
        raise HTTPException(status_code=404, detail="Persona not found")
    
    new_status = not existing.get("isActive", True)
    
    await db.autopilot_personas.update_one(
        {"id": persona_id, "user_id": current_user["id"]},
        {"$set": {"isActive": new_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": f"Persona {'activated' if new_status else 'paused'}", "isActive": new_status}


@api_router.delete("/autopilot/personas/{persona_id}")
async def delete_persona(persona_id: str, current_user: dict = Depends(get_current_user)):
    """Delete an autopilot persona."""
    result = await db.autopilot_personas.delete_one({"id": persona_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Persona not found")
    return {"message": "Persona deleted successfully"}


# Legacy single persona endpoint (backwards compatibility)
@api_router.get("/autopilot/persona")
async def get_persona(current_user: dict = Depends(get_current_user)):
    """Get user's first autopilot persona (legacy)."""
    persona = await db.autopilot_personas.find_one(
        {"user_id": current_user["id"]},
        {"_id": 0}
    )
    
    if not persona:
        return {}
    
    return persona


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
