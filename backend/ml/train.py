"""Machine Learning pipeline – synthetic data generation, model training,
evaluation, model selection, and prediction."""

import os
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Paths (relative to CWD, which is the project root)
_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(_DIR, "synthetic_data.csv")
MODEL_PATH = os.path.join(_DIR, "best_model.joblib")
PERF_PATH = os.path.join(_DIR, "performance.joblib")


# ── Synthetic Data ────────────────────────────────────────────────────────────

def generate_synthetic_data(n: int = 2000) -> pd.DataFrame:
    """Create a clearly-labelled SYNTHETIC dataset for development & testing.

    The profit target is computed with the exact business formula so the ML
    model learns the same relationship.  Gaussian noise is added to simulate
    real-world variance.
    """
    rng = np.random.RandomState(42)

    data = {
        "land_area": rng.uniform(0.5, 20, n),
        "seed_cost": rng.uniform(500, 15000, n),
        "fertilizer_cost": rng.uniform(1000, 20000, n),
        "pesticide_cost": rng.uniform(500, 10000, n),
        "labor_cost": rng.uniform(2000, 30000, n),
        "irrigation_cost": rng.uniform(1000, 15000, n),
        "machinery_cost": rng.uniform(3000, 40000, n),
        "transportation_cost": rng.uniform(500, 10000, n),
        "expected_yield": rng.uniform(5, 100, n),
        "market_price": rng.uniform(500, 5000, n),
    }
    df = pd.DataFrame(data)

    total_cost = (
        df["seed_cost"]
        + df["fertilizer_cost"]
        + df["pesticide_cost"]
        + df["labor_cost"]
        + df["irrigation_cost"]
        + df["machinery_cost"]
        + df["transportation_cost"]
    )
    revenue = df["expected_yield"] * df["market_price"]
    # Add some noise so ML has something non-trivial to learn
    noise = rng.normal(0, 2000, n)
    df["profit"] = revenue - total_cost + noise

    df.to_csv(DATA_PATH, index=False)
    return df


# ── Training ──────────────────────────────────────────────────────────────────

def train_models():
    """Train three regressors, evaluate, pick the best, and persist."""
    if not os.path.exists(DATA_PATH):
        generate_synthetic_data()
    df = pd.read_csv(DATA_PATH)

    X = df.drop(columns=["profit"])
    y = df["profit"]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    candidates = {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(random_state=42),
        "Random Forest": RandomForestRegressor(
            n_estimators=50, max_depth=12, random_state=42, n_jobs=-1
        ),
    }

    results = {}
    for name, model in candidates.items():
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        mae = mean_absolute_error(y_test, preds)
        mse = mean_squared_error(y_test, preds)
        rmse = float(np.sqrt(mse))
        r2 = r2_score(y_test, preds)
        results[name] = {
            "model": model,
            "mae": round(mae, 4),
            "mse": round(mse, 4),
            "rmse": round(rmse, 4),
            "r2": round(r2, 4),
        }

    best_name = max(results, key=lambda n: results[n]["r2"])
    best_model = results[best_name]["model"]

    joblib.dump(best_model, MODEL_PATH, compress=3)

    # Save performance summary (without model objects)
    perf_summary = {
        name: {k: v for k, v in m.items() if k != "model"}
        for name, m in results.items()
    }
    joblib.dump({"best": best_name, "metrics": perf_summary}, PERF_PATH)

    return best_name, perf_summary


# ── Prediction ────────────────────────────────────────────────────────────────

def load_model():
    if not os.path.exists(MODEL_PATH):
        train_models()
    return joblib.load(MODEL_PATH)


def predict_profit(features: dict) -> float:
    """Return ML-predicted profit for a single observation."""
    model = load_model()
    cols = [
        "land_area",
        "seed_cost",
        "fertilizer_cost",
        "pesticide_cost",
        "labor_cost",
        "irrigation_cost",
        "machinery_cost",
        "transportation_cost",
        "expected_yield",
        "market_price",
    ]
    row = {c: features.get(c, 0) for c in cols}
    df = pd.DataFrame([row], columns=cols)
    return float(model.predict(df)[0])


def get_performance():
    """Return saved performance metrics."""
    if not os.path.exists(PERF_PATH):
        train_models()
    return joblib.load(PERF_PATH)


if __name__ == "__main__":
    best, perf = train_models()
    print(f"Best model: {best}")
    for name, m in perf.items():
        print(f"  {name}: {m}")
