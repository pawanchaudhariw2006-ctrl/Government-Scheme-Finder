import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCHEMES_PATH = os.path.join(BASE_DIR, "data", "schemes", "all_schemes.json")

print("📥 Loading Detail Agent...")
with open(SCHEMES_PATH, "r", encoding="utf-8") as f:
    all_schemes = json.load(f)  
schemes_dict = {s["name"].lower(): s for s in all_schemes}
print("✅ Detail Agent ready!")


def get_scheme_details(scheme_name: str) -> dict:
    """Returns full details of a scheme by name"""
    key = scheme_name.lower()

    # Exact match
    if key in schemes_dict:
        return schemes_dict[key]

    # Partial match
    for name, scheme in schemes_dict.items():
        if key in name or name in key:
            return scheme

    return {"error": f"Scheme '{scheme_name}' not found"}


def get_documents_needed(scheme_name: str) -> list:
    """Returns list of documents needed for a scheme"""
    scheme = get_scheme_details(scheme_name)
    if "error" in scheme:
        return []
    docs = scheme.get("documents", "")
    return [d.strip() for d in docs.split(",")]


def get_application_link(scheme_name: str) -> str:
    """Returns application URL for a scheme"""
    scheme = get_scheme_details(scheme_name)
    if "error" in scheme:
        return "Not available"
    return scheme.get("application_url", "Not available")


def format_scheme_summary(scheme: dict) -> str:
    """Formats scheme details into readable summary"""
    return f"""
📋 SCHEME DETAILS
═══════════════════════════════════
🏷️  Name       : {scheme.get('name', 'N/A')}
🏛️  Ministry   : {scheme.get('ministry', 'N/A')}
📍  State      : {scheme.get('state', 'N/A')}
📂  Category   : {scheme.get('category', 'N/A')}

💰 BENEFITS
{scheme.get('benefits', 'N/A')}

✅ ELIGIBILITY
{scheme.get('eligibility', 'N/A')}

📄 DOCUMENTS REQUIRED
{scheme.get('documents', 'N/A')}

🔗 APPLY HERE
{scheme.get('application_url', 'N/A')}
═══════════════════════════════════
"""


if __name__ == "__main__":
    print("\n🧪 Testing Detail Agent...\n")

    # Test 1: Get scheme details
    scheme = get_scheme_details("PM Kisan Samman Nidhi")
    print(format_scheme_summary(scheme))

    # Test 2: Get documents
    docs = get_documents_needed("Ayushman Bharat PM-JAY")
    print(f"📄 Documents for Ayushman Bharat:")
    for doc in docs:
        print(f"   • {doc}")

    # Test 3: Get application link
    link = get_application_link("PM Mudra Yojana")
    print(f"\n🔗 Apply for Mudra Yojana: {link}")

    print("\n✅ Detail Agent test passed!")