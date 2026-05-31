# SteelVue - Steel Plant Reporting & Predictive Modeling Workspace

SteelVue is an open-source web application designed for modern steel manufacturing plants. It integrates daily operational reporting, analytics, and interactive machine learning stubs to optimize metallurgical workflows.

## Key Features

1. **Blast Furnace Performance Dashboard**:
   - Track production yield (Hot Metal in tons/day) and aggregate coke quality parameters ($M_{40}, M_{10}$, ash %).
   - Monitor fuel rates including Coke, Coal Dust Injection (CDI), and Nut Coke rates.
   - Interactive, custom SVG-based time-series trend lines, bar charts, and quality chemical correlation plots.
   - Live query filters by furnace (e.g. BF-1, BF-2, BF-3) and time ranges (7, 15, 30 days).

2. **Metallurgy Daily Log Entry**:
   - A multi-column operator portal to record daily furnace telemetry: slag rate, O2 enrichment %, Hot Blast Temperature (HBT), Sulfur, Silicon, Fe burden percentages, and raw feed tonnage.
   - Thorough frontend data bounds validation.

3. **Steel Plant Predictive Models**:
   - **Converter Drop Sensor**: Infers tap heat chemical limits ($P, S, C, H$ in ppm) using BOF blowing parameters.
   - **Reheating Furnace thermal modeling**: Simulates slab core heating and controls gas burner valves.
   - **Coal Blending Optimizer**: Adjusts coal blends (Prime, Semi-Soft, Imported) to minimize production cost while satisfying coke strength constraints.
   - **Predictive Maintenance**: Gauge mechanical wear percentages and remaining useful life (RUL) on tuyere cooling, tapholes, and hot stoves.

---

## Directory Structure

```
SteelPlant/
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── main.py           # FastAPI entrypoint and simulator endpoints
│   │   ├── database.py       # SQLAlchemy engine and session setup
│   │   ├── models.py         # SQLAlchemy relational database models
│   │   ├── schemas.py        # Pydantic input/output schemas
│   │   ├── crud.py           # Database transaction utilities
│   │   └── seed.py           # Mock database seeding script
│   └── requirements.txt      # Python dependencies
├── frontend/                 # Next.js TypeScript App Router frontend
│   ├── src/app/
│   │   ├── globals.css       # Premium custom glassmorphism stylesheet
│   │   ├── layout.tsx        # Base navigation layout wrapper
│   │   ├── page.tsx          # Interactive Dashboard main view
│   │   ├── add-report/       # Daily report submission form page
│   │   ├── components/       # Custom React sidebar and layouts
│   │   └── predictive-models/# Machine learning simulator playgrounds
│   └── package.json
└── predictive_models/        # Open-source ML model weight integration guides
    ├── README.md             # Integration instructions
    ├── converter_drop_sensor/# BOF sensor stub
    ├── reheating_furnace/    # Furnace slab thermal model stub
    ├── coal_blending/        # Coal blend coking optimizer stub
    └── maintenance/          # Asset health wear diagnostic model stub
```

---

## Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+

### Step 1: Run Backend API
1. Open a terminal in the project root directory.
2. Activate the virtual environment:
   ```bash
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   python -m pip install -r backend/requirements.txt
   ```
4. Seed mock database:
   ```bash
   PYTHONPATH=. python3 backend/app/seed.py
   ```
5. Run the server (starts on `127.0.0.1:8000`):
   ```bash
   PYTHONPATH=. python3 backend/app/main.py
   ```

### Step 2: Run Next.js Frontend
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Run development server (starts on `127.0.0.1:3000`):
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your web browser.

---

## Contributing & Extensibility
Contributors can replace mock model files inside `predictive_models/` with serialized ONNX or PyTorch weights. Refer to [predictive_models/README.md](file:///home/kumar/SteelPlant/predictive_models/README.md) for full instruction guides.
