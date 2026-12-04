from sentence_transformers import SentenceTransformer
import json
import numpy as np
import os

MODEL_NAME = "intfloat/multilingual-e5-large"

print("📥 Loading embedding model... (first time takes 2-3 mins)")
model = SentenceTransformer(MODEL_NAME)
print("✅ Model loaded!")

def load_schemes(path="../data/schemes/all_schemes.json"):
    with open(path, "r", encoding="utf-8") as f:
        schemes = json.load(f)
    print(f"📂 Loaded {len(schemes)} schemes")
    return schemes

def scheme_to_text(scheme):
    return f"""
    Scheme Name: {scheme.get('name', '')}
    Ministry: {scheme.get('ministry', '')}
    State: {scheme.get('state', '')}
    Category: {scheme.get('category', '')}
    Description: {scheme.get('description', '')}
    Eligibility: {scheme.get('eligibility', '')}
    Benefits: {scheme.get('benefits', '')}
    Documents Required: {scheme.get('documents', '')}
    """.strip()

def generate_embeddings(schemes):
    texts = [scheme_to_text(s) for s in schemes]
    print(f"🔄 Generating embeddings for {len(texts)} schemes...")
    embeddings = model.encode(
        texts,
        batch_size=32,
        show_progress_bar=True,
        normalize_embeddings=True
    )
    print(f"✅ Embeddings done! Shape: {embeddings.shape}")
    return embeddings

def save_embeddings(embeddings, path="../db/embeddings.npy"):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    np.save(path, embeddings)
    print(f"✅ Embeddings saved to {path}")

if __name__ == "__main__":
    print("\n🚀 Phase 1 — Step 2: Generating Embeddings...\n")
    schemes = load_schemes()
    embeddings = generate_embeddings(schemes)
    save_embeddings(embeddings)
    print("\n✅ Step 2 DONE! Now run ingest.py")