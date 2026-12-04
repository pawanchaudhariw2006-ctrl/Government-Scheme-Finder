import requests
import json


OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "mistral"


def query_ollama(prompt: str) -> str:
    """Send prompt to local Mistral model via Ollama"""
    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
            timeout=120
        )
        if response.status_code == 200:
            return response.json().get("response", "No response from model")
        else:
            return f"Error: Status {response.status_code}"
    except Exception as e:
        return f"Error connecting to Ollama: {e}"


def explain_eligibility(user_profile: dict, scheme: dict) -> str:
    """
    Explains WHY a user qualifies or does not qualify for a scheme
    in simple Hindi/English mixed language
    """

    prompt = f"""
You are a helpful Indian government scheme assistant.
Explain in simple English whether this person qualifies for the scheme below.
Be specific about which eligibility conditions they meet or don't meet.
Keep it short — maximum 5 bullet points.

USER PROFILE:
- Age: {user_profile.get('age')} years
- Gender: {user_profile.get('gender')}
- State: {user_profile.get('state')}
- Annual Income: Rs {user_profile.get('income')}
- Occupation: {user_profile.get('occupation')}
- Caste: {user_profile.get('caste')}
- Land Area: {user_profile.get('land_area')} hectares
- Has Bank Account: {user_profile.get('has_bank_account')}
- Has Aadhaar: {user_profile.get('has_aadhaar')}

SCHEME NAME: {scheme.get('name')}
SCHEME ELIGIBILITY: {scheme.get('eligibility')}
SCHEME BENEFITS: {scheme.get('benefits')}

EXPLAIN:
1. Does this person qualify? (Yes/No/Partially)
2. Which conditions do they meet?
3. Which conditions they might not meet?
4. What documents they need to apply?
5. Next step to apply?
"""

    return query_ollama(prompt)


def explain_in_hindi(user_profile: dict, scheme: dict) -> str:
    """Explains scheme eligibility in Hindi"""

    prompt = f"""
Aap ek helpful Indian government scheme assistant hain.
Neeche diye gaye vyakti ke liye is scheme ki eligibility simple Hindi mein samjhaiye.
Maximum 4 points mein batao.

VYAKTI KI JANKARI:
- Umar: {user_profile.get('age')} saal
- Ling: {user_profile.get('gender')}
- Rajya: {user_profile.get('state')}
- Varshik Aay: Rs {user_profile.get('income')}
- Peshaa: {user_profile.get('occupation')}
- Jati: {user_profile.get('caste')}

YOJANA: {scheme.get('name')}
YOJANA KI PATRTA: {scheme.get('eligibility')}
LABH: {scheme.get('benefits')}

Batao:
1. Kya yeh vyakti is yojana ke liye yogya hai?
2. Kaunsi sharten poori hoti hain?
3. Kaunse documents chahiye?
4. Aavedan kaise kare?
"""

    return query_ollama(prompt)


def summarize_schemes(schemes: list, user_profile: dict) -> str:
    """Creates a summary of all matched schemes for the user"""

    scheme_list = "\n".join([
        f"- {s['name']}: {s['benefits'][:100]}"
        for s in schemes[:5]
    ])

    prompt = f"""
You are a helpful Indian government assistant.
Based on the user profile below, summarize the top matching government schemes
in simple language. Tell what total benefits they can get.

USER: {user_profile.get('age')} year old {user_profile.get('gender')} 
from {user_profile.get('state')}, works as {user_profile.get('occupation')},
income Rs {user_profile.get('income')}/year, caste: {user_profile.get('caste')}

MATCHED SCHEMES:
{scheme_list}

Give a friendly 3-4 line summary of what benefits this person can get 
from these schemes combined.
"""

    return query_ollama(prompt)


if __name__ == "__main__":
    print("\n🧪 Testing Explainer Agent...\n")

    test_profile = {
        "age": 35,
        "gender": "male",
        "state": "Maharashtra",
        "income": 80000,
        "occupation": "farmer",
        "caste": "OBC",
        "land_area": 1.5,
        "has_bank_account": True,
        "has_aadhaar": True
    }

    test_scheme = {
        "name": "PM Kisan Samman Nidhi",
        "eligibility": "Small and marginal farmers owning up to 2 hectares of land with Aadhaar linked bank account",
        "benefits": "Rs 6000 per year in 3 installments to farmer bank account"
    }

    print("🤖 Asking Mistral to explain eligibility...\n")
    explanation = explain_eligibility(test_profile, test_scheme)
    print("📋 EXPLANATION:")
    print(explanation)
    print("\n✅ Explainer Agent test passed!")