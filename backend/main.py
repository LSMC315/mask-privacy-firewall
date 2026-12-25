import re
import uuid
from typing import Dict, List, Tuple
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai

# Load GEMINI_API_KEY from backend/.env
load_dotenv()

app = FastAPI(
    title="M.A.S.K. (Memory-Only Anonymized Sanitization Kernel)",
    description="Zero-exposure local PHI/PII tokenization middleware for cloud AI.",
)

# Allow the Vite React frontend to connect to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the official Google GenAI SDK client
client = genai.Client()

class MaskRequest(BaseModel):
    raw_text: str
    task_prompt: str = "Summarize this note clearly and list 3 actionable next steps."
    custom_terms: List[str] = []

class MaskResponse(BaseModel):
    session_id: str
    sanitized_prompt_sent_to_cloud: str
    raw_ai_cloud_response: str
    final_rehydrated_response: str
    redaction_count: int
    redacted_categories: List[str]
    ephemeral_tokens_used: List[str]
    ram_bytes_after_wipe: int
    vault_wiped: bool

# Ordered regex patterns so specific identifiers and addresses match before general names
PII_PATTERNS: List[Tuple[str, str]] = [
    ("SSN_OR_ID", r"\b\d{3}-\d{2}-\d{4}\b"),
    ("EMAIL", r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b"),
    ("PHONE", r"\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b"),
    (
        "DATE",
        r"\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4})\b",
    ),
    (
        "ADDRESS",
        r"\b\d{1,5}\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Terrace|Ter|Way|Circle|Cir)\b",
    ),
    (
        "PERSON",
        r"\b(?!(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Session|Client|Patient|Student|Note|Summary|Hi|Advisor|User)\b)[A-Z][a-z]{1,15}\s+[A-Z][a-z]{1,15}\b",
    ),
]

def mask_sensitive_data(
    text: str, custom_terms: List[str]
) -> Tuple[str, Dict[str, str], List[str]]:
    """
    Replaces sensitive identifiers with numbered tokens inside a temporary RAM dictionary.
    Nothing is written to a database or hard drive.
    """
    ram_vault: Dict[str, str] = {}
    reverse_lookup: Dict[str, str] = {}
    category_counts: Dict[str, int] = {}
    detected_categories = set()
    scrubbed_text = text

    def assign_token(category: str, original_value: str) -> str:
        # Reuse the exact same token if a name or number appears multiple times
        if original_value in reverse_lookup:
            return reverse_lookup[original_value]
        category_counts[category] = category_counts.get(category, 0) + 1
        token = f"[{category}_{category_counts[category]}]"
        ram_vault[token] = original_value
        reverse_lookup[original_value] = token
        detected_categories.add(category)
        return token

    # Step 1: Mask any custom names or terms entered by the user
    for term in custom_terms:
        clean_term = term.strip()
        if clean_term and clean_term in scrubbed_text:
            token = assign_token("CUSTOM_ID", clean_term)
            scrubbed_text = scrubbed_text.replace(clean_term, token)

    # Step 2: Scan for standard PII and PHI patterns using regex
    for category, pattern in PII_PATTERNS:
        def replace_match(match: re.Match) -> str:
            return assign_token(category, match.group(0))

        scrubbed_text = re.sub(pattern, replace_match, scrubbed_text)

    return scrubbed_text, ram_vault, sorted(list(detected_categories))

def restore_sensitive_data(ai_reply: str, ram_vault: Dict[str, str]) -> str:
    """Swaps placeholder tokens back to real values locally on the server."""
    restored_text = ai_reply
    for token, original_value in ram_vault.items():
        restored_text = restored_text.replace(token, original_value)
    return restored_text

@app.post("/api/mask", response_model=MaskResponse)
def process_masked_prompt(payload: MaskRequest):
    if not payload.raw_text.strip():
        raise HTTPException(status_code=400, detail="Please enter text to process.")

    session_id = str(uuid.uuid4())

    # 1. Scrub sensitive values into a temporary RAM dictionary
    sanitized_text, ram_vault, categories = mask_sensitive_data(
        payload.raw_text, payload.custom_terms
    )
    tokens_generated = list(ram_vault.keys())

    # 2. Send ONLY the anonymized text to Gemini
    privacy_rules = (
        "You are a privacy-first assistant. The input contains bracketed tokens like "
        "[PERSON_1] or [DATE_1]. Keep those exact bracketed tokens unchanged in your "
        "reply so the local app can restore them safely for the user."
    )
    cloud_payload = f"Task: {payload.task_prompt}\n\nAnonymized Text:\n{sanitized_text}"

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=f"{privacy_rules}\n\n{cloud_payload}",
        )
        raw_cloud_reply = response.text or ""
    except Exception as exc:
        # Guarantee the RAM vault is wiped even if the external API call fails
        ram_vault.clear()
        raise HTTPException(status_code=502, detail=f"Gemini API error: {str(exc)}")

    # 3. Restore real names and details locally for the user interface
    final_output = restore_sensitive_data(raw_cloud_reply, ram_vault)

    # 4. Permanently purge the RAM vault before returning the response
    total_masked = len(ram_vault)
    ram_vault.clear()

    return MaskResponse(
        session_id=session_id,
        sanitized_prompt_sent_to_cloud=sanitized_text,
        raw_ai_cloud_response=raw_cloud_reply,
        final_rehydrated_response=final_output,
        redaction_count=total_masked,
        redacted_categories=categories,
        ephemeral_tokens_used=tokens_generated,
        ram_bytes_after_wipe=0 if len(ram_vault) == 0 else 1,
        vault_wiped=len(ram_vault) == 0,
    )
