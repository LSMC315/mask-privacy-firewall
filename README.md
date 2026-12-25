# M.A.S.K. (Memory-Only Anonymized Sanitization Kernel)

**A zero-exposure privacy firewall that masks sensitive personal and health data in temporary memory before prompts reach cloud AI.**

Built for **SLAY HACKS 2026**.

---

## Dual-Language Architecture Overview

### Plain-English Explanation (For Caregivers, Educators & Teams)
When healthcare workers, teachers, or students paste notes into an AI tool, sensitive personal and health details like names, phone numbers, and ID numbers get sent to cloud servers. **M.A.S.K.** acts like a privacy filter on your own computer. Before your text goes to the cloud AI, M.A.S.K. masks those real details with temporary code words (like `[PERSON_1]` or `[PHONE_1]`) inside temporary memory. The AI summarizes your note using only those code words, and M.A.S.K. swaps your real names back in on your screen before permanently erasing its session memory.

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
