import os
import json
import google.generativeai as genai

MODEL = "gemini-2.5-flash"

def get_genai_model():
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("VITE_GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY or VITE_GEMINI_API_KEY not set in environment.")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel(MODEL)

def parse_json(text):
    clean = text.replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        return []

def get_diagnosis_suggestions(symptoms: str, age: int, gender: str):
    model = get_genai_model()
    prompt = f"""As Samu AI, a medical AI assistant, analyze the following patient symptoms and provide 3 possible diagnostic suggestions.
Patient Details:
- Age: {age}
- Gender: {gender}
- Symptoms: {symptoms}

Return ONLY a JSON array (no markdown):
[{{ "condition": "string", "probability": 0.0, "explanation": "string", "priority": "Critical"|"Urgent"|"Stable" }}]"""
    
    response = model.generate_content(prompt)
    if not response.text:
        raise ValueError("Empty response from Gemini")
    
    return parse_json(response.text)

def analyze_patient_dossier(patient: dict, query: str):
    model = get_genai_model()
    prompt = f"""You are Samu AI, a medical AI assistant. Patient dossier:
{json.dumps(patient, indent=2)}

Question: {query}
Provide a professional, concise medical analysis."""
    
    response = model.generate_content(prompt)
    if not response.text:
        raise ValueError("Empty response from Gemini")
    return response.text

def get_agent_response(message: str):
    model = get_genai_model()
    prompt = f"""You are Samu AI, the medical AI assistant for the MedChain Emergency System. 
Analyze the following input: "{message}"

Return a JSON object with this structure:
{{
  "text": "Your helpful response message",
  "diagnoses": [
    {{
      "condition": "Condition Name",
      "probability": 0.9,
      "explanation": "Reasoning",
      "priority": "Critical" | "Urgent" | "Stable"
    }}
  ]
}}
If the input doesn't warrant diagnoses, return an empty array for diagnoses.
Do not include markdown blocks."""
    
    response = model.generate_content(prompt)
    if not response.text:
        raise ValueError("Empty response from Gemini")
    
    try:
        content = parse_json(response.text)
        if isinstance(content, dict):
            return {"content": content}
        else:
            return {"content": {"text": response.text, "diagnoses": []}}
    except Exception:
        return {"content": {"text": response.text, "diagnoses": []}}
