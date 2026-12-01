"""Build clean, verified india_locations.json with all 28 States and 8 Union Territories."""

import json
import os
import re

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_PATH = os.path.join(BASE_DIR, "india_states_districts_raw.json")
OUT_PATH = os.path.join(BASE_DIR, "india_locations.json")

UNION_TERRITORIES = {
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Lakshadweep",
    "Puducherry",
}


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def build():
    with open(RAW_PATH, "r", encoding="utf-8") as f:
        raw = json.load(f)

    state_map = {}
    for entry in raw["states"]:
        name = entry["state"]
        # Clean suffixes
        name = (
            name.replace(" (UT)", "")
            .replace(" (NCT)", "")
            .strip()
        )
        state_map[name] = sorted(list(dict.fromkeys(entry["districts"])))

    # Apply official post-2019/2020 Indian administrative boundaries:
    # 1. Andaman and Nicobar Islands (3 official districts)
    state_map["Andaman and Nicobar Islands"] = [
        "Nicobar",
        "North and Middle Andaman",
        "South Andaman",
    ]

    # 2. Dadra and Nagar Haveli and Daman and Diu (merged Jan 26, 2020 -> 3 districts)
    dnh = state_map.pop("Dadra and Nagar Haveli", ["Dadra and Nagar Haveli"])
    dd = state_map.pop("Daman and Diu", ["Daman", "Diu"])
    state_map["Dadra and Nagar Haveli and Daman and Diu"] = sorted(
        list(dict.fromkeys(dnh + dd))
    )

    # 3. Ladakh (formed Oct 31, 2019 -> 2 districts) & Jammu and Kashmir (20 districts)
    state_map["Ladakh"] = ["Kargil", "Leh"]
    if "Jammu and Kashmir" in state_map:
        state_map["Jammu and Kashmir"] = [
            d for d in state_map["Jammu and Kashmir"] if d not in {"Kargil", "Leh"}
        ]

    # 4. Lakshadweep (1 official administrative district)
    state_map["Lakshadweep"] = ["Lakshadweep"]

    # Exact 28 States + 8 UTs list
    ordered_28_states = [
        "Andhra Pradesh",
        "Arunachal Pradesh",
        "Assam",
        "Bihar",
        "Chhattisgarh",
        "Goa",
        "Gujarat",
        "Haryana",
        "Himachal Pradesh",
        "Jharkhand",
        "Karnataka",
        "Kerala",
        "Madhya Pradesh",
        "Maharashtra",
        "Manipur",
        "Meghalaya",
        "Mizoram",
        "Nagaland",
        "Odisha",
        "Punjab",
        "Rajasthan",
        "Sikkim",
        "Tamil Nadu",
        "Telangana",
        "Tripura",
        "Uttar Pradesh",
        "Uttarakhand",
        "West Bengal",
    ]
    ordered_8_uts = [
        "Andaman and Nicobar Islands",
        "Chandigarh",
        "Dadra and Nagar Haveli and Daman and Diu",
        "Delhi",
        "Jammu and Kashmir",
        "Ladakh",
        "Lakshadweep",
        "Puducherry",
    ]

    records = []
    for name in ordered_28_states + ordered_8_uts:
        districts = state_map.get(name, [])
        assert len(districts) > 0, f"Missing districts for {name}"
        records.append(
            {
                "id": slugify(name),
                "name": name,
                "type": "Union Territory" if name in UNION_TERRITORIES else "State",
                "country": "India",
                "districts": districts,
            }
        )

    output = {
        "country": "India",
        "data_source": "Census of India / Local Government Directory (LGD) & MHA Administrative Reorganization Updates",
        "total_states": len(ordered_28_states),
        "total_union_territories": len(ordered_8_uts),
        "states": records,
    }

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print(
        f"Generated {OUT_PATH}: {len(ordered_28_states)} States, {len(ordered_8_uts)} UTs, "
        f"{sum(len(r['districts']) for r in records)} total districts."
    )


if __name__ == "__main__":
    build()
