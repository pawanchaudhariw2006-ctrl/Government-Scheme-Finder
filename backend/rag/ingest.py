import faiss
import numpy as np
import json
import os
import pickle

EMBEDDINGS_PATH = "../db/embeddings.npy"
SCHEMES_PATH    = "../data/schemes/all_schemes.json"
FAISS_INDEX_PATH = "../db/faiss_index.bin"
METADATA_PATH   = "../db/schemes_metadata.pkl"

def build_faiss_index(embeddings):
    dimension = embeddings.shape[1]
    print(f"🔧 Building FAISS index — dimension: {dimension}")
    index = faiss.IndexFlatIP(dimension)
    index.add(embeddings.astype(np.float32))
    print(f"✅ FAISS index built with {index.ntotal} vectors")
    return index

def save_index(index, schemes):
    os.makedirs("../db", exist_ok=True)
    faiss.write_index(index, FAISS_INDEX_PATH)
    print(f"✅ FAISS index saved!")
    with open(METADATA_PATH, "wb") as f:
        pickle.dump(schemes, f)
    print(f"✅ Metadata saved!")

def test_search(index, schemes):
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer("intfloat/multilingual-e5-large")
    query = "schemes for farmers in Maharashtra"
    print(f"\n🔍 Test search: '{query}'")
    query_embedding = model.encode([query], normalize_embeddings=True)
    scores, indices = index.search(query_embedding.astype(np.float32), k=5)
    print("\n🎯 Top 5 matching schemes:")
    for i, (score, idx) in enumerate(zip(scores[0], indices[0])):
        scheme = schemes[idx]
        print(f"   {i+1}. {scheme['name']} (Score: {score:.3f}) — {scheme['state']}")

if __name__ == "__main__":
    print("\n🚀 Phase 1 — Step 3: Building FAISS Index...\n")
    print("📥 Loading embeddings...")
    embeddings = np.load(EMBEDDINGS_PATH)
    print(f"✅ Embeddings loaded: {embeddings.shape}")
    with open(SCHEMES_PATH, "r", encoding="utf-8") as f:
        schemes = json.load(f)
    index = build_faiss_index(embeddings)
    save_index(index, schemes)
    test_search(index, schemes)
    print("\n✅ Phase 1 COMPLETE! RAG Pipeline is ready!")
    print("🎉 Now move to Phase 2 — Building AI Agents!")