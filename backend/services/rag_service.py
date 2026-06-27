import logging
import json
from backend.database import client, embedding_fn

logger = logging.getLogger("rag_service")

def query_rag(collection_name: str, query_text: str, n_results: int = 3) -> list:
    """Queries a specific ChromaDB collection using vector similarity search."""
    try:
        # Get collection
        collection = client.get_collection(
            name=collection_name,
            embedding_function=embedding_fn
        )
        
        # Query collection
        results = collection.query(
            query_texts=[query_text],
            n_results=n_results
        )
        
        # Parse and return results
        items = []
        if results and results.get("ids") and results["ids"][0]:
            ids = results["ids"][0]
            documents = results["documents"][0]
            metadatas = results["metadatas"][0]
            distances = results["distances"][0] if "distances" in results else [0.0] * len(ids)
            
            for i in range(len(ids)):
                # Deserialize serialized fields
                meta = {}
                for k, v in metadatas[i].items():
                    try:
                        # If field looks like JSON list or dict, try to deserialize it
                        if isinstance(v, str) and (v.startswith("[") or v.startswith("{")):
                            meta[k] = json.loads(v)
                        else:
                            meta[k] = v
                    except Exception:
                        meta[k] = v
                        
                items.append({
                    "id": ids[i],
                    "document": documents[i],
                    "metadata": meta,
                    "score": float(distances[i]) # distance: lower is closer
                })
        
        return items
    except Exception as e:
        logger.error(f"Error querying collection {collection_name}: {str(e)}")
        return []

def get_by_id(collection_name: str, doc_id: str) -> dict:
    """Retrieves a document directly by its ID from a collection."""
    try:
        collection = client.get_collection(
            name=collection_name,
            embedding_function=embedding_fn
        )
        result = collection.get(ids=[doc_id])
        if result and result.get("ids"):
            meta = {}
            for k, v in result["metadatas"][0].items():
                try:
                    if isinstance(v, str) and (v.startswith("[") or v.startswith("{")):
                        meta[k] = json.loads(v)
                    else:
                        meta[k] = v
                except Exception:
                    meta[k] = v
            return {
                "id": result["ids"][0],
                "document": result["documents"][0],
                "metadata": meta
            }
    except Exception as e:
        logger.error(f"Error getting ID {doc_id} from {collection_name}: {str(e)}")
    return None
