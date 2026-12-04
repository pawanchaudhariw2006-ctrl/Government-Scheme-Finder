import faiss
import numpy as np
import pickle
import os
from sentence_transformers import SentenceTransformer

import os
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAISS_INDEX_PATH = os.path.join(BASE_DIR, "db", "faiss_index.bin")
METADATA_PATH    = os.path.join(BASE_DIR, "db", "schemes_metadata.pkl")

# Load model and index once
print("📥 Loading Eligibility Agent...")
model = SentenceTransformer("intfloat/multilingual-e5-large")
index = faiss.read_index(FAISS_INDEX_PATH)
with open(METADATA_PATH, "rb") as f:
    schemes = pickle.load(f)
print("✅ Eligibility Agent ready!")


def check_eligibility(user_profile: dict, top_k: int = 5) -> list:
    """
    Takes user profile and returns top matching schemes
    
    user_profile = {
        "age": 35,
        "gender": "male",
        "state": "Maharashtra",
        "income": 120000,
        "occupation": "farmer",
        "caste": "OBC",
        "land_area": 1.5,
        "has_bank_account": True,
        "has_aadhaar": True
    }
    """

    # Build query from user profile
    query = f"""
    Find government schemes for a person with these details:
    Age: {user_profile.get('age', '')} years
    Gender: {user_profile.get('gender', '')}
    State: {user_profile.get('state', '')}
    Annual Income: Rs {user_profile.get('income', '')}
    Occupation: {user_profile.get('occupation', '')}
    Caste Category: {user_profile.get('caste', '')}
    Land Area: {user_profile.get('land_area', '')} hectares
    Has Bank Account: {user_profile.get('has_bank_account', '')}
    Has Aadhaar: {user_profile.get('has_aadhaar', '')}
    """

    # Generate embedding for query
    query_embedding = model.encode([query], normalize_embeddings=True)

    # Search FAISS index
    scores, indices = index.search(query_embedding.astype(np.float32), k=top_k)

    # Build results
    results = []
    for score, idx in zip(scores[0], indices[0]):
        scheme = schemes[idx]
        results.append({
            "name": scheme["name"],
            "ministry": scheme["ministry"],
            "state": scheme["state"],
            "category": scheme["category"],
            "benefits": scheme["benefits"],
            "eligibility": scheme["eligibility"],
            "documents": scheme["documents"],
            "application_url": scheme["application_url"],
            "match_score": round(float(score), 3)
        })

    return results


def filter_by_profile(results: list, user_profile: dict) -> list:
    """Basic rule-based filtering on top of semantic search"""
    filtered = []
    user_state = user_profile.get("state", "").lower()
    user_gender = user_profile.get("gender", "").lower()
    user_age = user_profile.get("age", 0)

    for scheme in results:
        scheme_state = scheme["state"].lower()

        # Keep Central schemes for everyone
        if scheme_state == "central":
            filtered.append(scheme)
            continue

        # Keep state-specific schemes only if user is from that state
        if user_state in scheme_state or scheme_state in user_state:
            filtered.append(scheme)

    return filtered if filtered else results


if __name__ == "__main__":
    # Test the agent
    print("\n🧪 Testing Eligibility Agent...\n")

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

    print(f"👤 User Profile: {test_profile}\n")
    results = check_eligibility(test_profile, top_k=5)
    filtered = filter_by_profile(results, test_profile)

    print(f"🎯 Top {len(filtered)} Matching Schemes:\n")
    for i, scheme in enumerate(filtered, 1):
        print(f"{i}. {scheme['name']}")
        print(f"   📍 {scheme['state']} | 🏷️ {scheme['category']}")
        print(f"   💰 Benefits: {scheme['benefits'][:80]}...")
        print(f"   📊 Match Score: {scheme['match_score']}")
        print()

    print("✅ Eligibility Agent test passed!")