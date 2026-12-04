import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from agents.eligibility_agent import check_eligibility, filter_by_profile
from agents.detail_agent import get_scheme_details, get_documents_needed, format_scheme_summary
from agents.explainer_agent import explain_eligibility, summarize_schemes


def run_agent(user_profile: dict, explain: bool = True, top_k: int = 5):
    """
    Main coordinator that runs all agents in sequence:
    1. Eligibility Agent  — finds matching schemes
    2. Detail Agent       — fetches full scheme details
    3. Explainer Agent    — explains why user qualifies
    """

    print("\n" + "="*60)
    print("🤖 AI AGENT FOR GOVERNMENT SCHEME DISCOVERY")
    print("="*60)

    # ── STEP 1: Eligibility Agent ─────────────────────────────
    print("\n🔍 STEP 1: Finding matching schemes...")
    results = check_eligibility(user_profile, top_k=top_k)
    filtered = filter_by_profile(results, user_profile)
    print(f"✅ Found {len(filtered)} matching schemes!")

    # ── STEP 2: Detail Agent ──────────────────────────────────
    print("\n📋 STEP 2: Fetching scheme details...")
    detailed_schemes = []
    for scheme in filtered:
        details = get_scheme_details(scheme["name"])
        if "error" not in details:
            details["match_score"] = scheme["match_score"]
            detailed_schemes.append(details)

    # ── STEP 3: Display Results ───────────────────────────────
    print("\n" + "="*60)
    print(f"🎯 TOP {len(detailed_schemes)} SCHEMES FOR YOU")
    print("="*60)

    for i, scheme in enumerate(detailed_schemes, 1):
        print(f"\n{'─'*50}")
        print(f"#{i} {scheme['name']}")
        print(f"   📍 {scheme['state']} | 🏷️ {scheme['category']}")
        print(f"   💰 {scheme['benefits'][:100]}...")
        print(f"   ✅ Eligibility: {scheme['eligibility'][:100]}...")
        print(f"   📄 Documents: {scheme['documents'][:80]}...")
        print(f"   🔗 Apply: {scheme['application_url']}")
        print(f"   📊 Match Score: {scheme['match_score']}")

    # ── STEP 4: Explainer Agent ───────────────────────────────
    if explain and detailed_schemes:
        print("\n" + "="*60)
        print("🤖 STEP 3: AI Explanation (powered by Mistral)...")
        print("="*60)

        # Explain top scheme
        top_scheme = detailed_schemes[0]
        print(f"\n📌 Explaining eligibility for: {top_scheme['name']}\n")
        explanation = explain_eligibility(user_profile, top_scheme)
        print(explanation)

        # Overall summary
        print("\n" + "─"*50)
        print("📊 OVERALL SUMMARY OF YOUR BENEFITS:")
        print("─"*50)
        summary = summarize_schemes(detailed_schemes, user_profile)
        print(summary)

    print("\n" + "="*60)
    print("✅ AGENT RUN COMPLETE!")
    print("="*60)

    return detailed_schemes


if __name__ == "__main__":
    # Test the full coordinator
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

    print("👤 Testing with profile:")
    for key, val in test_profile.items():
        print(f"   {key}: {val}")

    results = run_agent(test_profile, explain=True, top_k=5)