"""Live end-to-end integration test runner against a real running Uvicorn server."""

import time
import threading
import uvicorn
import requests
import backend
from backend.main import app

def run_server():
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="warning")

if __name__ == "__main__":
    t = threading.Thread(target=run_server, daemon=True)
    t.start()
    time.sleep(2)  # Wait for server startup

    base = "http://127.0.0.1:8000"
    print("Testing against running server at", base)

    # 1. Health check
    res = requests.get(f"{base}/")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print("✓ 1. Health check OK:", res.json())

    # 2. Register
    username = f"farmer_{int(time.time())}"
    reg_payload = {
        "username": username,
        "email": f"{username}@farm.org",
        "password": "strongPassword123",
        "full_name": "Suresh Verma"
    }
    res = requests.post(f"{base}/auth/register", json=reg_payload)
    assert res.status_code == 200, f"Register failed: {res.text}"
    print("✓ 2. Registration OK for:", res.json()["username"])

    # 3. Login
    login_payload = {
        "username": username,
        "password": "strongPassword123"
    }
    res = requests.post(f"{base}/auth/login/json", json=login_payload)
    assert res.status_code == 200, f"Login failed: {res.text}"
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("✓ 3. Login OK, JWT token acquired")

    # 4. Profile
    res = requests.get(f"{base}/auth/profile", headers=headers)
    assert res.status_code == 200, f"Profile failed: {res.text}"
    print("✓ 4. Profile OK:", res.json()["full_name"])

    # 5. Prediction
    # Formula check:
    # Total Cost = 4500+8000+3500+12000+4000+15000+3000 = 50,000
    # Expected Revenue = 40 * 2275 = 91,000
    # Net Profit = 91000 - 50000 = 41,000
    pred_payload = {
        "farmer_name": "Suresh Verma",
        "location": "Ludhiana, Punjab",
        "land_area": 5.0,
        "soil_type": "Alluvial",
        "season": "Rabi",
        "crop_type": "Wheat",
        "seed_cost": 4500.0,
        "fertilizer_cost": 8000.0,
        "pesticide_cost": 3500.0,
        "labor_cost": 12000.0,
        "irrigation_cost": 4000.0,
        "machinery_cost": 15000.0,
        "transportation_cost": 3000.0,
        "expected_yield": 40.0,
        "market_price": 2275.0
    }
    res = requests.post(f"{base}/predictions/", json=pred_payload, headers=headers)
    assert res.status_code == 200, f"Prediction failed: {res.text}"
    pred = res.json()
    assert pred["total_cost"] == 50000.0, f"Total cost mismatch: {pred['total_cost']}"
    assert pred["expected_revenue"] == 91000.0, f"Revenue mismatch: {pred['expected_revenue']}"
    assert pred["predicted_profit"] == 41000.0, f"Profit mismatch: {pred['predicted_profit']}"
    assert pred["profit_status"] == "PROFIT", f"Status mismatch: {pred['profit_status']}"
    print(f"✓ 5. Prediction calculation verified: Cost=₹{pred['total_cost']}, Rev=₹{pred['expected_revenue']}, Profit=₹{pred['predicted_profit']} ({pred['profit_status']})")
    pred_id = pred["id"]

    # 6. List predictions
    res = requests.get(f"{base}/predictions/", headers=headers)
    assert res.status_code == 200, f"List failed: {res.text}"
    assert len(res.json()) >= 1
    print("✓ 6. List predictions OK, count =", len(res.json()))

    # 7. Dashboard analytics
    res = requests.get(f"{base}/dashboard/analytics", headers=headers)
    assert res.status_code == 200, f"Dashboard stats failed: {res.text}"
    stats = res.json()
    assert stats["total_predictions"] >= 1
    assert stats["total_revenue"] >= 91000.0
    print("✓ 7. Dashboard analytics OK:", stats["total_predictions"], "predictions, Revenue: ₹", stats["total_revenue"])

    # 8. Dashboard charts
    res = requests.get(f"{base}/dashboard/charts", headers=headers)
    assert res.status_code == 200, f"Charts failed: {res.text}"
    charts = res.json()
    assert len(charts["crop_profit_comparison"]) >= 1
    print("✓ 8. Dashboard charts OK, crops counted:", len(charts["crop_profit_comparison"]))

    # 9. ML performance metrics
    res = requests.get(f"{base}/ml/performance", headers=headers)
    assert res.status_code == 200, f"ML performance failed: {res.text}"
    perf = res.json()
    print("✓ 9. ML Model performance metrics OK, Best Model:", perf["best_model"])
    for m in perf["models"]:
        print(f"   Model: {m['model_name']} -> R2: {m['r2']}, RMSE: {m['rmse']}")

    # 10. Multi-crop comparison
    compare_payload = {
        "crops": [
            {
                "crop_type": "Wheat",
                "seed_cost": 4500, "fertilizer_cost": 8000, "pesticide_cost": 3500,
                "labor_cost": 12000, "irrigation_cost": 4000, "machinery_cost": 15000,
                "transportation_cost": 3000, "expected_yield": 40, "market_price": 2275
            },
            {
                "crop_type": "Rice",
                "seed_cost": 5000, "fertilizer_cost": 9500, "pesticide_cost": 4500,
                "labor_cost": 16000, "irrigation_cost": 8000, "machinery_cost": 14000,
                "transportation_cost": 3500, "expected_yield": 48, "market_price": 2183
            }
        ]
    }
    res = requests.post(f"{base}/ml/compare", json=compare_payload, headers=headers)
    assert res.status_code == 200, f"Compare failed: {res.text}"
    comp = res.json()
    print("✓ 10. Multi-crop comparison OK, Best Crop:", comp["best_crop"])

    # 11. Delete prediction
    res = requests.delete(f"{base}/predictions/{pred_id}", headers=headers)
    assert res.status_code == 204, f"Delete failed: {res.status_code}"
    print("✓ 11. Delete prediction OK")

    print("\n==========================================")
    print("ALL 11 BACKEND API TESTS PASSED PERFECTLY!")
    print("==========================================")
