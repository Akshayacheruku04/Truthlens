import os
import json
import uuid
import logging
import shutil
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from backend.database import initialize_database
from backend.services.ocr_service import extract_text_from_image
from backend.services.scraper_service import scrape_url
from backend.services.rag_service import query_rag, get_by_id
from backend.services.llm_service import generate_evaluation, generate_followup_response

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("app")

# Initialize app
app = FastAPI(title="AI TruthLens Backend")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Upload directory
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "temp_uploads")
HISTORY_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "history.json")
USERS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "users.json")

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(os.path.dirname(HISTORY_FILE), exist_ok=True)

import webbrowser
import threading
import time

def open_browser():
    # Wait for uvicorn to successfully bind port 8000
    time.sleep(2.0)
    logger.info("Opening browser to http://127.0.0.1:8000")
    webbrowser.open("http://127.0.0.1:8000")

# Startup event
@app.on_event("startup")
async def startup_db():
    initialize_database()
    threading.Thread(target=open_browser, daemon=True).start()

# Helpers
def save_uploaded_file(upload_file: UploadFile) -> str:
    """Saves uploaded file to temp uploads directory."""
    file_id = str(uuid.uuid4())
    ext = os.path.splitext(upload_file.filename)[1]
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}{ext}")
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
        
    return file_path

def add_to_history(module: str, query: str, result: dict, username: Optional[str] = None):
    """Saves search to local history.json file, optionally mapped to a user."""
    history = []
    if os.path.exists(HISTORY_FILE):
        try:
            with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                history = json.load(f)
        except Exception:
            history = []
            
    # Add new item
    history.insert(0, {
        "id": str(uuid.uuid4()),
        "username": username,
        "module": module,
        "query": query,
        "item_name": result.get("name") or result.get("headline") or result.get("claim") or query,
        "verdict": result.get("verdict") or result.get("status") or result.get("truth_score") or "Processed",
        "result": result,
        "is_favorite": False
    })
    
    # Keep only recent 150 items to allow room for multiple users
    history = history[:150]
    
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)

# Endpoints
@app.post("/api/product")
async def evaluate_product(
    name: Optional[str] = Form(None),
    url: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    x_user_scope: Optional[str] = Header(None)
):
    text_query = ""
    source_type = "text"
    img_path = None
    scraped_title = None
    scraped_price = None
    scraped_currency = None
    
    if url:
        logger.info(f"Product URL received: {url}")
        scrape_res = scrape_url(url)
        text_query = scrape_res.get("content", "")
        scraped_title = scrape_res.get("title", "")
        scraped_price = scrape_res.get("scraped_price")
        scraped_currency = scrape_res.get("currency")
        source_type = "url"
    elif image:
        logger.info(f"Product Image received: {image.filename}")
        img_path = save_uploaded_file(image)
        text_query = extract_text_from_image(img_path)
        source_type = "image"
    elif name:
        logger.info(f"Product Name received: {name}")
        text_query = name
    else:
        raise HTTPException(status_code=400, detail="Missing product name, URL or image.")

    # Retrieve vector context
    logger.info(f"Querying vector database with: {text_query[:100]}...")
    context = query_rag(collection_name="products", query_text=text_query, n_results=3)
    
    # Generate final answer
    try:
        result = generate_evaluation(
            module="product", 
            query=text_query, 
            context_docs=context, 
            image_path=img_path,
            original_query=url or name,
            scraped_title=scraped_title,
            scraped_price=scraped_price,
            scraped_currency=scraped_currency
        )
    finally:
        if img_path and os.path.exists(img_path):
            try:
                os.remove(img_path)
            except Exception:
                pass
                
    result["source_type"] = source_type
    
    # Add to history
    add_to_history("product", name or url or (image.filename if image else "Image Upload"), result, x_user_scope)
    
    return result

@app.post("/api/food")
async def evaluate_food(
    name: Optional[str] = Form(None),
    url: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    x_user_scope: Optional[str] = Header(None)
):
    text_query = ""
    source_type = "text"
    img_path = None
    
    if url:
        logger.info(f"Food URL received: {url}")
        scrape_res = scrape_url(url)
        text_query = scrape_res.get("content", "")
        source_type = "url"
    elif image:
        logger.info(f"Food Nutrition Image received: {image.filename}")
        img_path = save_uploaded_file(image)
        text_query = extract_text_from_image(img_path)
        source_type = "image"
    elif name:
        logger.info(f"Food Name received: {name}")
        text_query = name
    else:
        raise HTTPException(status_code=400, detail="Missing food name, URL or image.")

    context = query_rag(collection_name="food", query_text=text_query, n_results=3)
    
    try:
        result = generate_evaluation(module="food", query=text_query, context_docs=context, image_path=img_path)
    finally:
        if img_path and os.path.exists(img_path):
            try:
                os.remove(img_path)
            except Exception:
                pass
                
    result["source_type"] = source_type
    
    add_to_history("food", name or url or (image.filename if image else "Image Upload"), result, x_user_scope)
    
    return result

@app.post("/api/remedies")
async def evaluate_remedies(
    claim: Optional[str] = Form(None),
    url: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    x_user_scope: Optional[str] = Header(None)
):
    text_query = ""
    source_type = "text"
    img_path = None
    
    if url:
        logger.info(f"Remedies URL received: {url}")
        scrape_res = scrape_url(url)
        text_query = scrape_res.get("content", "")
        source_type = "url"
    elif image:
        logger.info(f"Remedies Image received: {image.filename}")
        img_path = save_uploaded_file(image)
        text_query = extract_text_from_image(img_path)
        source_type = "image"
    elif claim:
        logger.info(f"Remedies Claim received: {claim}")
        text_query = claim
    else:
        raise HTTPException(status_code=400, detail="Missing claim query, URL or image.")

    context = query_rag(collection_name="health_claims", query_text=text_query, n_results=3)
    
    try:
        result = generate_evaluation(module="remedies", query=text_query, context_docs=context, image_path=img_path)
    finally:
        if img_path and os.path.exists(img_path):
            try:
                os.remove(img_path)
            except Exception:
                pass
                
    result["source_type"] = source_type
    
    add_to_history("remedies", claim or url or (image.filename if image else "Image Upload"), result, x_user_scope)
    
    return result

@app.post("/api/news")
async def evaluate_news(
    headline: Optional[str] = Form(None),
    url: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    x_user_scope: Optional[str] = Header(None)
):
    text_query = ""
    source_type = "text"
    img_path = None
    
    if url:
        logger.info(f"News URL received: {url}")
        scrape_res = scrape_url(url)
        text_query = scrape_res.get("content", "")
        source_type = "url"
    elif image:
        logger.info(f"News Screenshot received: {image.filename}")
        img_path = save_uploaded_file(image)
        text_query = extract_text_from_image(img_path)
        source_type = "image"
    elif headline:
        logger.info(f"News Headline received: {headline}")
        text_query = headline
    else:
        raise HTTPException(status_code=400, detail="Missing news headline, URL or image.")

    context = query_rag(collection_name="news", query_text=text_query, n_results=3)
    
    try:
        result = generate_evaluation(module="news", query=text_query, context_docs=context, image_path=img_path)
    finally:
        if img_path and os.path.exists(img_path):
            try:
                os.remove(img_path)
            except Exception:
                pass
                
    result["source_type"] = source_type
    
    add_to_history("news", headline or url or (image.filename if image else "Image Upload"), result, x_user_scope)
    
    return result

# Conversational Follow Up endpoint
@app.post("/api/followup")
async def conversational_followup(
    module: str = Form(...),
    query: str = Form(...),
    message: str = Form(...),
    context_str: str = Form(...)
):
    logger.info(f"Follow up message: {message} for {module}")
    # Call the LLM follow-up service
    result = generate_followup_response(module, query, message, context_str)
    return result

async def get_comparison_item_data(module: str, query: str) -> dict:
    """Helper to evaluate or fetch data for a comparison item (name or URL)."""
    collection_name = "products"
    if module == "food":
        collection_name = "food"
    elif module == "remedies":
        collection_name = "health_claims"
    elif module == "news":
        collection_name = "news"

    # 1. Check if query matches a seed database ID directly
    doc = get_by_id(collection_name, query)
    if doc:
        return doc.get("metadata")

    # 2. Check if query is in seed list as name or id
    data_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", f"{collection_name}.json")
    if os.path.exists(data_file):
        try:
            with open(data_file, "r", encoding="utf-8") as f:
                data = json.load(f)
            for item in data:
                item_name = item.get("name") or item.get("headline") or item.get("claim")
                item_id = item.get("id") or item.get("food_id") or item.get("claim_id") or item.get("news_id")
                if (item_name and item_name.lower() == query.lower()) or (item_id and item_id.lower() == query.lower()):
                    return item
        except Exception:
            pass

    # 3. If not found, trigger a live evaluation!
    text_query = query
    img_path = None
    scraped_title = None
    scraped_price = None
    scraped_currency = None
    
    if query.startswith("http://") or query.startswith("https://"):
        scrape_res = scrape_url(query)
        text_query = scrape_res.get("content", "")
        scraped_title = scrape_res.get("title", "")
        scraped_price = scrape_res.get("scraped_price")
        scraped_currency = scrape_res.get("currency")
        
    context = query_rag(collection_name=collection_name, query_text=text_query, n_results=3)
    result = generate_evaluation(
        module=module, 
        query=text_query, 
        context_docs=context, 
        image_path=img_path,
        original_query=query,
        scraped_title=scraped_title,
        scraped_price=scraped_price,
        scraped_currency=scraped_currency
    )
    return result

# Side-by-side comparison endpoint
@app.post("/api/compare")
async def compare_items(
    module: str = Form(...),
    item_id_1: str = Form(...),
    item_id_2: str = Form(...)
):
    logger.info(f"Comparing {item_id_1} and {item_id_2} in module {module}")
    try:
        data1 = await get_comparison_item_data(module, item_id_1)
        data2 = await get_comparison_item_data(module, item_id_2)
        return {
            "item1": data1,
            "item2": data2
        }
    except Exception as e:
        logger.error(f"Comparison execution failed: {str(e)}")
        return {
            "item1": {"name": item_id_1, "price": 0.0, "verdict": "Evaluation Failed", "description": str(e)},
            "item2": {"name": item_id_2, "price": 0.0, "verdict": "Evaluation Failed", "description": str(e)}
        }

# User Authentication endpoints
class UserAuth(BaseModel):
    username: str
    password: str

@app.post("/api/auth/register")
async def register_user(auth: UserAuth):
    username = auth.username.strip()
    password = auth.password
    
    if not username or not password:
        raise HTTPException(status_code=400, detail="Username and password are required")
        
    users = []
    if os.path.exists(USERS_FILE):
        try:
            with open(USERS_FILE, "r", encoding="utf-8") as f:
                users = json.load(f)
        except Exception:
            users = []
            
    if any(u["username"].lower() == username.lower() for u in users):
        raise HTTPException(status_code=400, detail="Username already exists")
        
    import bcrypt
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    
    users.append({
        "username": username,
        "password_hash": hashed.decode('utf-8')
    })
    
    with open(USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(users, f, indent=2)
        
    return {"success": True, "message": "User registered successfully"}

@app.post("/api/auth/login")
async def login_user(auth: UserAuth):
    username = auth.username.strip()
    password = auth.password
    
    if not username or not password:
        raise HTTPException(status_code=400, detail="Username and password are required")
        
    if not os.path.exists(USERS_FILE):
        raise HTTPException(status_code=400, detail="Invalid username or password")
        
    try:
        with open(USERS_FILE, "r", encoding="utf-8") as f:
            users = json.load(f)
    except Exception:
        raise HTTPException(status_code=500, detail="Internal server error")
        
    user = next((u for u in users if u["username"].lower() == username.lower()), None)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid username or password")
        
    import bcrypt
    password_bytes = password.encode('utf-8')
    hash_bytes = user["password_hash"].encode('utf-8')
    
    if not bcrypt.checkpw(password_bytes, hash_bytes):
        raise HTTPException(status_code=400, detail="Invalid username or password")
        
    return {"success": True, "username": user["username"]}

# History Endpoints with User Scope
@app.get("/api/history")
async def get_history(x_user_scope: Optional[str] = Header(None)):
    if not os.path.exists(HISTORY_FILE):
        return []
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            history = json.load(f)
        # Filter by user scope (header value)
        filtered_history = [item for item in history if item.get("username") == x_user_scope]
        return filtered_history
    except Exception:
        return []

@app.post("/api/history/favorite/{item_id}")
async def toggle_favorite(item_id: str, x_user_scope: Optional[str] = Header(None)):
    if not os.path.exists(HISTORY_FILE):
        raise HTTPException(status_code=404, detail="History empty")
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            history = json.load(f)
            
        found = False
        for item in history:
            if item["id"] == item_id and item.get("username") == x_user_scope:
                item["is_favorite"] = not item["is_favorite"]
                found = True
                break
                
        if not found:
            raise HTTPException(status_code=404, detail="History item not found or unauthorized")

        with open(HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump(history, f, indent=2)
            
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/history/{item_id}")
async def delete_history_item(item_id: str, x_user_scope: Optional[str] = Header(None)):
    if not os.path.exists(HISTORY_FILE):
        raise HTTPException(status_code=404, detail="History empty")
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            history = json.load(f)
            
        new_history = []
        found = False
        for item in history:
            if item["id"] == item_id:
                if item.get("username") == x_user_scope:
                    found = True
                    continue
            new_history.append(item)
            
        if not found:
            raise HTTPException(status_code=404, detail="History item not found or unauthorized")

        with open(HISTORY_FILE, "w", encoding="utf-8") as f:
            json.dump(new_history, f, indent=2)
            
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Serve static frontend folder (once built)
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend", "dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
