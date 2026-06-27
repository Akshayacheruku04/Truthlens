import os
import json
import logging
import chromadb
from chromadb.utils import embedding_functions

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("database")

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "chroma_db")
DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")

# Create persistent client
client = chromadb.PersistentClient(path=DB_PATH)

# Use standard sentence-transformers embedding function
# This will use all-MiniLM-L6-v2 model
embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")

COLLECTIONS = [
    "products",
    "reviews",
    "nutrition",
    "food",
    "scientific_papers",
    "health_claims",
    "news",
    "fact_checks"
]

def initialize_database():
    """Initializes collections and seeds data if empty."""
    logger.info(f"Initializing ChromaDB at: {DB_PATH}")
    
    for coll_name in COLLECTIONS:
        # Get or create collection
        collection = client.get_or_create_collection(
            name=coll_name,
            embedding_function=embedding_fn
        )
        
        # Check if collection is empty
        if collection.count() == 0:
            logger.info(f"Seeding collection: {coll_name}")
            seed_collection(coll_name, collection)
        else:
            logger.info(f"Collection {coll_name} already contains {collection.count()} documents.")

def seed_collection(name, collection):
    """Loads seed data from json and inserts it into ChromaDB."""
    file_name = "remedies.json" if name == "health_claims" else f"{name}.json"
    file_path = os.path.join(DATA_DIR, file_name)
    if not os.path.exists(file_path):
        logger.warning(f"Seed file not found: {file_path}")
        return
        
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            
        ids = []
        documents = []
        metadatas = []
        
        for idx, item in enumerate(data):
            # Generate ID
            item_id = item.get("paper_id") or item.get("id") or item.get("food_id") or item.get("claim_id") or item.get("news_id") or f"{name}_{idx}"
            ids.append(item_id)
            
            # Construct text document to embed
            doc_text = ""
            if name == "products":
                doc_text = f"Product: {item.get('name')} by {item.get('brand')}. {item.get('description')}. Pros: {', '.join(item.get('pros', []))}. Cons: {', '.join(item.get('cons', []))}."
            elif name == "reviews":
                doc_text = f"Reviews for product {item.get('product_id')}. Common complaints: {', '.join(item.get('most_common_complaints', []))}. Loved features: {', '.join(item.get('most_loved_features', []))}."
            elif name == "nutrition":
                doc_text = f"Nutrition facts for {item.get('name')}. Calories: {item.get('calories')}, Sugar: {item.get('sugar')}g, Protein: {item.get('protein')}g, Fat: {item.get('fat')}g."
            elif name == "food":
                doc_text = f"Food: {item.get('name')}. Ingredients: {', '.join(item.get('ingredients', []))}. Health score: {item.get('health_score')}."
            elif name == "health_claims":
                doc_text = f"Claim: {item.get('claim')}. Status: {item.get('status')}. Strength: {item.get('evidence_strength')}. Explanation: {item.get('scientific_explanation')}."
            elif name == "scientific_papers":
                doc_text = f"Scientific Paper: {item.get('title')} published in {item.get('journal')} ({item.get('year')}). Key findings: {item.get('key_findings')}."
            elif name == "news":
                doc_text = f"News Headline: {item.get('headline')}. Source: {item.get('source')}. Credibility: {item.get('credibility_rating')}. Explanation: {item.get('explanation_summary')}."
            elif name == "fact_checks":
                doc_text = f"Fact Check for news {item.get('news_id')}. Summary: {item.get('fact_check_summary')}."
            else:
                doc_text = json.dumps(item)
                
            documents.append(doc_text)
            
            # Flatten or serialize nested properties to store in metadata
            meta = {}
            for k, v in item.items():
                if isinstance(v, (dict, list)):
                    meta[k] = json.dumps(v)
                else:
                    meta[k] = v
            metadatas.append(meta)
            
        if ids:
            collection.add(
                ids=ids,
                documents=documents,
                metadatas=metadatas
            )
            logger.info(f"Successfully seeded {len(ids)} items in {name}.")
    except Exception as e:
        logger.error(f"Error seeding collection {name}: {str(e)}")

if __name__ == "__main__":
    initialize_database()
