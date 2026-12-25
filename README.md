# M.A.S.K. (Memory-Only Anonymized Sanitization Kernel)

**A zero-exposure privacy firewall that masks sensitive personal and health data in temporary memory before prompts reach cloud AI.**

Built for **SLAY HACKS 2026**.

---

## Dual-Language Architecture Overview

### Plain-English Explanation (For Caregivers, Educators & Teams)
When healthcare workers, teachers, or students paste real notes into an AI tool, sensitive personal and health details—like names, phone numbers, and ID numbers—get sent to cloud servers. **M.A.S.K.** acts like a privacy filter on your own computer. Before your text goes to the cloud AI, M.A.S.K. masks those real details with temporary code words (like `[PERSON_1]` or `[PHONE_1]`) inside temporary memory. The AI summarizes your note using only those code words, and M.A.S.K. swaps your real names back in on your screen before permanently erasing its session memory.

### Technical Cybersecurity Architecture (For Engineers & Auditors)
* **Local Deterministic Regex & Custom Entity Parser:** Intercepts outbound payloads in FastAPI and matches high-risk identifiers (`SSN_OR_ID`, `EMAIL`, `PHONE`, `DATE`, `ADDRESS`, `PERSON`, and user-defined custom strings) using ordered regular expressions.
* **Ephemeral Session Memory Vault (`O(1)` Lookup):** Generates a unique `UUIDv4` session context and stores reversible token mappings strictly inside an in-memory Python dictionary (`ram_vault`). Zero database writes, disk caching, or persistent logs occur.
* **Zero-Exposure Cloud Inference:** Treats external LLM APIs as an untrusted boundary, transmitting only tokenized, anonymized text over HTTPS to `gemini-3.5-flash-lite` via the `google-genai` SDK with strict system instructions to preserve token boundaries.
* **Guaranteed Memory Purge:** Re-hydrates tokens locally upon response receipt and executes `ram_vault.clear()` inside both `try` and `except` blocks, ensuring zero byte retention in session memory even on upstream API failure.

---

## Project Structure

```text
mask-privacy-firewall/
├── backend/
│   ├── main.py              # FastAPI sanitization kernel & Gemini client
│   ├── .env                 # Local GEMINI_API_KEY (excluded from Git)
│   └── requirements.txt     # Python dependencies
└── frontend/
    ├── index.html           # Custom M.A.S.K. SVG favicon & title
    └── src/
        └── App.jsx          # 3-Stage Cloud Wire Inspector UI
```

---

## Complete Local Setup Guide

### Prerequisites
* **Python 3.10+** installed
* **Node.js 18+** and `npm` installed
* A free **Gemini API Key** from [Google AI Studio](https://google.com)

### Step 1: Clone the Repository
```bash
git clone https://github.com
cd mask-privacy-firewall
```

### Step 2: Set Up and Run the FastAPI Kernel (`backend/`)
Open a terminal inside the project root and set up your Python virtual environment:

```bash
cd backend
python3 -m venv venv
```

Activate the virtual environment:
* **Mac / Linux / WSL:** `source venv/bin/activate`
* **Windows (Command Prompt / PowerShell):** `venv\Scripts\activate`

Install the required Python packages:
```bash
pip install fastapi uvicorn google-genai pydantic python-dotenv
```

Create a `.env` file inside the `backend/` folder and add your Gemini API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

Start the FastAPI server:
```bash
uvicorn main:app --reload
```
The API kernel will now be running at `http://127.0.0.1:8000` (interactive API docs available at `http://127.0.0`).

### Step 3: Set Up and Run the Cloud Wire Inspector (`frontend/`)
Open a **second terminal window** (keep the FastAPI backend running in the first window), navigate to the `frontend/` folder, and start the React dev server:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser and click any sample preset (**Caregiver Sample**, **Student Sample**, or **IT Ticket Sample**) followed by **Mask Prompt & Run AI** to inspect the live redaction pipeline.

---

*Note: Documentation structure and UI scaffolding were organized with AI-assisted design workflows while keeping all security logic, architecture decisions, and testing under human engineering control.*
