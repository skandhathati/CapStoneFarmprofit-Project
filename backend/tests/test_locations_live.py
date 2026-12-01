"""Live verification for State/UT-only location dropdown, /api/predict, and frontend routes."""

import time
import requests

base = "http://127.0.0.1:8000"

# 1. Verify all 28 States + 8 UTs
r_states = requests.get(f"{base}/api/locations/states", timeout=5)
assert r_states.status_code == 200, r_states.text
data = r_states.json()
assert data["total_states"] == 28, f"Expected 28 states, got {data['total_states']}"
assert data["total_union_territories"] == 8, f"Expected 8 UTs, got {data['total_union_territories']}"
assert len(data["states"]) == 36
print("OK: 28 States + 8 UTs = 36 total verified!")

# 2. Register & login
uname = f"state_tester_{int(time.time())}"
requests.post(
    f"{base}/auth/register",
    json={"username": uname, "email": f"{uname}@farm.in", "password": "password123", "full_name": "Kisan"},
)
tok = requests.post(
    f"{base}/auth/login/json",
    json={"username": uname, "password": "password123"},
).json()["access_token"]
headers = {"Authorization": f"Bearer {tok}"}

# 3. Verify missing state is rejected with 422
r_bad = requests.post(
    f"{base}/api/predict",
    headers=headers,
    json={
        "farmer_name": "Kisan",
        "state": "",
        "land_area": 5,
        "soil_type": "Alluvial",
        "season": "Rabi",
        "water_availability": "Moderate",
        "crop_type": "Wheat",
        "seed_cost": 4500,
        "fertilizer_cost": 8000,
        "pesticide_cost": 3500,
        "labor_cost": 12000,
        "irrigation_cost": 4000,
        "machinery_cost": 15000,
        "transportation_cost": 3000,
        "expected_yield": 40,
        "market_price": 2275,
    },
)
assert r_bad.status_code == 422, f"Expected 422 for missing state, got {r_bad.status_code}"
print("OK: Missing State/UT rejected with 422!")

# 4. Verify valid /api/predict with State only (India default internally)
r_ok = requests.post(
    f"{base}/api/predict",
    headers=headers,
    json={
        "farmer_name": "Kisan",
        "state": "Maharashtra",
        "land_area": 5,
        "soil_type": "Black",
        "season": "Kharif",
        "water_availability": "Moderate",
        "crop_type": "Cotton",
        "seed_cost": 6000,
        "fertilizer_cost": 11000,
        "pesticide_cost": 8500,
        "labor_cost": 18000,
        "irrigation_cost": 5000,
        "machinery_cost": 12000,
        "transportation_cost": 4000,
        "expected_yield": 22,
        "market_price": 6620,
    },
)
assert r_ok.status_code == 200, r_ok.text
pred = r_ok.json()
assert pred["state"] == "Maharashtra"
assert pred["country"] == "India"
assert pred["location"] == "Maharashtra"
assert len(pred["recommended_crops"]) > 0
print("OK: /api/predict saved State='Maharashtra' (country='India') & recommended:", [c["crop_type"] for c in pred["recommended_crops"]])

# 5. Verify Prediction History displays saved State
r_hist = requests.get(f"{base}/predictions/", headers=headers).json()
assert r_hist[0]["state"] == "Maharashtra"
requests.delete(f"{base}/predictions/{pred['id']}", headers=headers)
print("OK: Prediction History persisted & returned State='Maharashtra'!")

# 6. Verify Frontend routes respond 200
for url in ["http://localhost:5173", "http://localhost:5173/dashboard", "http://localhost:5173/predict"]:
    assert requests.get(url, headers={"Accept": "text/html"}, timeout=5).status_code == 200
print("OK: Frontend routes (/, /dashboard, /predict) all return 200 OK!")
