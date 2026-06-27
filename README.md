# AI TruthLens - Explainable Consumer Intelligence Platform

AI TruthLens is a modern, full-stack consumer intelligence platform that helps users analyze products, grocery ingredients, health remedies, and news articles. It utilizes a multi-collection **ChromaDB RAG pipeline**, local embedding matching, and an explainable AI dashboard.

---

## Key Modules

### 1. Product Intelligence
* **Analyze** product specs, price fair value, and review reliability.
* **Detect** fake, bot-generated, or heavily sponsored review farms.
* **Recommendations**: AI Buy Verdicts (Recommended, Caution, Avoid) with budget-friendly alternative **AI Dupes**.

### 2. Food Intelligence
* **Verify** nutrition tables and ingredient properties.
* **Detect** hidden additives (e.g. Maltodextrin in "Sugar Free" claimed products).
* **Decoders**: Simple English translations of chemical food codes.
* **Suitability**: Auto-checks dietary alignments (Vegetarian, Vegan, Keto, Diabetics, High Blood Pressure warnings).

### 3. Remedies & Scientific Claims
* **Evaluate** health claims (e.g. "Does turmeric cure cancer?").
* **Score** scientific evidence strength (Strong, Moderate, Weak) based on clinical trials.
* **Safety**: Shows benefits, side effects, and serious drug interactions.

### 4. News Verification
* **Check** headlines and url stories for clickbait, sensationalism, and political bias.
* **Fact-Checking**: Cross-references Snopes, Reuters, BBC, and Nature data logs.

---

## Project Structure

```
ai-truthlens/
├── backend/
│   ├── app.py                     # FastAPI entry point & CORS
│   ├── database.py                # ChromaDB vector initialization & seeding
│   ├── requirements.txt           # fastapi, uvicorn, chromadb, sentence-transformers, etc.
│   ├── services/
│   │   ├── ocr_service.py         # Image OCR with simulated parsing fallbacks
│   │   ├── scraper_service.py     # BeautifulSoup scrapers with anti-block heuristics
│   │   ├── rag_service.py         # RAG collection query mechanics
│   │   └── llm_service.py         # LLM synthesis (Gemini SDK / Ollama / Fallback Expert Engine)
│   └── data/                      # Initial seed RAG database documents (Products, Foods, News)
├── frontend/
│   ├── src/                       # React modules (Dashboard, Compare, History)
│   ├── index.html                 # Entry layout
│   └── tailwind.config.js         # Glassmorphic UI specifications
├── run.bat                        # Unified launch script
└── README.md                      # Documentation
```

---

## Quick Start

1. Double-click the **`run.bat`** script in the root directory.
2. The script will automatically:
   - Install Python dependencies specified in `requirements.txt`.
   - Download node modules and compile the React production package.
   - Boot the FastAPI server on `http://localhost:8000`.
   - Open your browser to load the dashboard.

---

## Configurations & API Keys

To enable real-time generative responses from advanced models, create a `.env` file inside the `backend/` directory:

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
```

If no API key is specified, the system automatically falls back to **Fallback Expert Mode**, using vector similarity indexes in ChromaDB combined with structured rule-based reasoning engines to evaluate search terms, calculate scores, and generate evidence cards.

---

## Manual Execution (Developers)

If you wish to run the backend and frontend separately during development:

### Backend
```bash
# Install packages
pip install -r backend/requirements.txt
# Run FastAPI server
uvicorn backend.app:app --reload --port 8000
```

### Frontend (Vite hot-reloading dev server)
```bash
cd frontend
npm install
npm run dev
```
*(Note: If running frontend dev server on port 5173, make sure backend is running on port 8000 to enable API forwarding)*
