# FarmProfit – AI-Based Agricultural Profitability Prediction & Decision Support System

**FarmProfit** is a full-stack agricultural decision support web application that helps farmers forecast pre-cultivation profit or loss using authoritative financial formulas, Scikit-learn regression models, and regional Indian state crop insights.

---

## Technology Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS, Recharts, Lucide Icons, Axios, React Router v6
- **Backend**: Python, FastAPI, Pydantic, SQLAlchemy ORM, SQLite, Bcrypt, PyJWT
- **Machine Learning**: Scikit-learn (Linear Regression, Decision Tree, Random Forest), Pandas, NumPy, Joblib

---

## Key Features

1. **Landing & About Pages**: Clear overview of FarmProfit objectives, financial formulas, and ML pipeline.
2. **Farmer Authentication**: Secure registration, JWT login, protected routes, and profile management.
3. **Classic Farmer Dashboard**: Live KPI cards, profitable vs. loss-making crop tags, 4 dynamic Recharts visualizations, recent predictions table, and an interactive **Background Theme Switcher** (*Classic Ivory*, *Soft Sage*, *Warm Linen*, *Slate Mist*).
4. **Crop Profitability Prediction**: 15+ input parameters including a searchable **State / Union Territory** dropdown (all **28 Indian States** & **8 Union Territories**), soil type, season, water availability, 7 itemized farming costs, expected yield, and market price.
5. **Dual Profit Engine**: Authoritative formula calculation (`Revenue − Total Cost = Profit/Loss`) paired with a trained Random Forest ML estimate and state-based crop recommendations.
6. **20-Crop Comparison Module**: Side-by-side comparison of 20 crops stored in SQLite (`GET /crops/`), preset season filters, comparative bar charts, and an agronomic directory.
7. **Prediction History & PDF Reports**: Filterable history (by crop and date), itemized breakdown modal, record deletion, and printable PDF reports.
8. **ML Analytics Dashboard**: Live evaluation metrics (`MAE`, `MSE`, `RMSE`, `R² Score`) and 1-click model retraining.

---

## Project Folder Structure

```text
FarmProfit/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── SearchableSelect.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── data/
│   │   │   └── cropsData.js
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── CropComparison.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── PredictionHistory.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── ProfitPrediction.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── data/
│   │   ├── build_india_locations.py
│   │   └── india_locations.json
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── train.py
│   │   ├── synthetic_data.csv
│   │   ├── best_model.joblib
│   │   └── performance.joblib
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── crops.py
│   │   ├── dashboard.py
│   │   ├── locations.py
│   │   ├── ml_routes.py
│   │   └── prediction.py
│   ├── tests/
│   │   ├── test_locations_live.py
│   │   └── test_server_live.py
│   ├── __init__.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── requirements.txt
│   ├── schemas.py
│   ├── seed_crops.py
│   ├── seed_locations.py
│   └── utils.py
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Setup & Startup Commands (Windows PowerShell)

### 1. Install Dependencies

**Backend:**
```powershell
cd C:\Users\skand\OneDrive\Desktop\Farmprofit
pip install -r backend\requirements.txt
python -m backend.ml.train
```

**Frontend:**
```powershell
cd C:\Users\skand\OneDrive\Desktop\Farmprofit\frontend
npm install
```

### 2. Run Locally (Two Separate Terminals)

**Terminal 1 – Start Backend (FastAPI):**
```powershell
cd C:\Users\skand\OneDrive\Desktop\Farmprofit
$env:PYTHONPATH="."; python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 – Start Frontend (React + Vite):**
```powershell
cd C:\Users\skand\OneDrive\Desktop\Farmprofit\frontend
npm run dev
```

### 3. Local URLs

- **Main Website**: `http://localhost:5173`
- **Farmer Dashboard**: `http://localhost:5173/dashboard`
- **Backend API**: `http://127.0.0.1:8000`
- **Swagger API Docs**: `http://127.0.0.1:8000/docs`
