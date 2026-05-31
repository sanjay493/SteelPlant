# Implementation Plan - Blast Furnace Performance Monitoring App

This plan details the design and implementation of a Blast Furnace Performance Monitoring Dashboard and Reporting Application, constructed with a FastAPI backend and a Next.js frontend using vanilla CSS styling (custom premium glassmorphism dark theme). It also outlines the structural foundation for future steel plant models (predictive maintenance, converter drop sensor, reheating furnace slab temperature, and coal blending).

---

## User Review Required

> [!IMPORTANT]
> **Tailwind CSS vs. Vanilla CSS:** We are choosing to build this project using Vanilla CSS/CSS Modules to maintain strict control over styles, avoid unnecessary package dependencies, and deliver a custom-tailored, premium aesthetic (glassmorphism, custom charts, dark mode) as requested by the guidelines. Let us know if you prefer Tailwind CSS instead.
> 
> **Database Solution:** We will use SQLite for local database persistence. This is highly suitable for reporting applications, development, and self-contained open-source distribution. If this runs in a production cluster in the future, we can easily swap SQLite with PostgreSQL by changing the database connection string.

---

## Open Questions

> [!NOTE]
> 1. **Blast Furnace Names:** Are there specific names or IDs for your blast furnaces (e.g., *BF-1, BF-2, BF-3, or specific names like "Kalyani", "Mithila"*) that you want prepopulated? We will default to `BF-1`, `BF-2`, and `BF-3` for our mock data.
> 2. **Mock Predictions for Predictive Models:** For the predictive models (Converter drop sensor, Reheating slab temp, Coal blending, Maintenance), do you have mock datasets or specific formulas, or should we create realistic interactive simulation dashboards where users can input data and get simulated real-time predictions? We plan to implement simulated interactive playgrounds for these.

---

## Proposed Changes

We will organize the code into three main components:
1. `backend/`: FastAPI server with database models, CRUD code, api endpoints, and sample/mock data generation scripts.
2. `frontend/`: Next.js application with TypeScript, containing dashboard page, reports data entry, and predictive models tabs.
3. `predictive_models/`: A directory with documentation and script stubs for the other steel plant modules to demonstrate how they sit in this repository.

### Component: Backend (FastAPI)

#### [NEW] [database.py](file:///home/kumar/SteelPlant/backend/app/database.py)
Sets up the SQLite database connection using SQLAlchemy and declarative models.

#### [NEW] [models.py](file:///home/kumar/SteelPlant/backend/app/models.py)
Defines the `BlastFurnaceReport` model containing:
- `id` (Primary Key)
- `date` (Date, indexed)
- `furnace_id` (String, indexed)
- `hot_metal_prod` (Float, tons/day)
- `slag_rate` (Float, kg/tHM)
- `coke_rate` (Float, kg/tHM)
- `cdi_rate` (Float, kg/tHM)
- `nut_coke_rate` (Float, kg/tHM)
- `o2_enrichment` (Float, %)
- `hbt` (Float, Hot Blast Temperature °C)
- `s_in_hm` (Float, % Sulfur in Hot Metal)
- `si_in_hm` (Float, % Silicon in Hot Metal)
- `iron_ore_lump` (Float, tons)
- `sinter` (Float, tons)
- `pellet` (Float, tons)
- `fe_in_burden` (Float, %)
- `m10` (Float, % M10 coke strength)
- `m40` (Float, % M40 coke strength)
- `coke_ash` (Float, %)

#### [NEW] [schemas.py](file:///home/kumar/SteelPlant/backend/app/schemas.py)
Defines Pydantic schemas for data validation on input (reporting) and serialization on output.

#### [NEW] [crud.py](file:///home/kumar/SteelPlant/backend/app/crud.py)
Handles queries to the database: creating a report, listing reports filtered by date and furnace, and fetching dashboard summaries.

#### [NEW] [main.py](file:///home/kumar/SteelPlant/backend/app/main.py)
Contains the FastAPI app initialization, handles CORS, and exposes REST endpoints:
- `GET /api/furnaces` - Lists active furnaces
- `GET /api/reports` - Gets reports with filtering
- `POST /api/reports` - Creates a new daily report
- `GET /api/reports/summary` - Gets aggregate metrics (avg production, fuel rates, etc.)
- `POST /api/predict/converter` - Simulates converter drop sensor prediction
- `POST /api/predict/reheating` - Simulates slab temp prediction and gas control
- `POST /api/predict/coal-blending` - Simulates coal blending optimizer
- `POST /api/predict/maintenance` - Simulates predictive maintenance timeline

#### [NEW] [seed.py](file:///home/kumar/SteelPlant/backend/app/seed.py)
Generates 30 days of realistic daily metrics for three blast furnaces (`BF-1`, `BF-2`, `BF-3`) to make the dashboard fully visual upon first startup.

---

### Component: Frontend (Next.js)

The frontend will use a dark, modern dashboard layout with a premium glassmorphic style (rich gradients, glowing borders, high-quality transitions).

#### [NEW] [globals.css](file:///home/kumar/SteelPlant/frontend/app/globals.css)
Defines the modern design system: CSS variables for colors (Slate, Flame Orange, Electric Blue, Emerald, Gold), glassmorphism cards, layouts, animations, and custom typography.

#### [NEW] [layout.tsx](file:///home/kumar/SteelPlant/frontend/app/layout.tsx)
Shared UI shell containing:
- Sidebar navigation (Dashboard, Report Input, Predictive Models, Repository Areas)
- Top bar with system health metrics (Active furnaces, connection status)

#### [NEW] [page.tsx](file:///home/kumar/SteelPlant/frontend/app/page.tsx)
Main dashboard UI:
- **Overview Cards**: Show KPI values (Total Hot Metal, Avg Coke Rate, Slag Rate, O2 Enrichment) with Sparklines and percentage comparisons.
- **Filters**: Date range picker and Furnace Selector.
- **Charts Section**: Custom React responsive SVG charts showing:
  - Hot Metal production trends & Fuel Rate (stacked Coke, CDI, Nut Coke rates).
  - Chemical composition correlation (Sulfur vs. Silicon over time).
  - Coke strength parameters (M40 vs. M10).
  - Burden feedstock distribution (Sinter vs. Pellet vs. Lump Ore).

#### [NEW] [add-report/page.tsx](file:///home/kumar/SteelPlant/frontend/app/add-report/page.tsx)
Interactive data entry form with input validation, enabling operators to log new daily blast furnace metrics.

#### [NEW] [predictive-models/page.tsx](file:///home/kumar/SteelPlant/frontend/app/predictive-models/page.tsx)
Dedicated portal with tabs for the open-source community to explore steel plant predictive models:
1. **Converter Drop Sensor**: Input steel heat composition and predict P, S, C, H in ppm.
2. **Reheating Furnace Control**: Visual slab simulation predicting core/surface temperature and controlling burner gas flow.
3. **Coal Blending Optimizer**: Select blend ratios of prime/semi-soft/imported coals to predict Coke Ash, M40, M10, and calculate the cost per ton.
4. **Predictive Maintenance**: Gauge failure probabilities on blast furnace critical assets (Tuyeres, Stoves, Taphole).

---

### Component: Open Source Stubs (`predictive_models/`)

To support future developers working on other steel plant projects in this repository, we will create a dedicated python directory showing where their custom PyTorch/TensorFlow models will be implemented.

#### [NEW] [predictive_models/README.md](file:///home/kumar/SteelPlant/predictive_models/README.md)
Documentation guiding open-source contributors on how to hook up their model training notebooks, serialized weights (ONNX/H5), and how the FastAPI backend integrates with them.

#### [NEW] [predictive_models/converter_drop_sensor/predict.py](file:///home/kumar/SteelPlant/predictive_models/converter_drop_sensor/predict.py)
Python stub demonstrating prediction of P, S, C, H ppm from optical/chemical sensor readings.

#### [NEW] [predictive_models/reheating_furnace/slab_temp.py](file:///home/kumar/SteelPlant/predictive_models/reheating_furnace/slab_temp.py)
Python stub for Reheating furnace thermal modeling and gas control valves.

#### [NEW] [predictive_models/coal_blending/optimizer.py](file:///home/kumar/SteelPlant/predictive_models/coal_blending/optimizer.py)
Python stub for Linear Programming optimization of coal blends to minimize coke cost while satisfying ash and strength limits.

---

## Verification Plan

### Automated Tests
- We will write FastAPI integration tests (`backend/app/test_main.py`) verifying API endpoints using `pytest`.
- We will include an automated seeding verification script that inserts mock records and checks if query filters work correctly.

### Manual Verification
1. **Run Backend:**
   - Command: `uvicorn app.main:app --reload --port 8000` (Listening on `127.0.0.1:8000`).
   - Open Swagger docs: `http://127.0.0.1:8000/docs` to test endpoint functions.
2. **Run Frontend:**
   - Command: `npm run dev` (Listening on `127.0.0.1:3000`).
   - Access dashboard, input a new report, verify that charts update immediately.
   - Interact with the simulations under "Predictive Models" to verify that predictions calculate and render dynamically.

### Security Verification
- Ensure servers listen on `127.0.0.1`, never `0.0.0.0` during development.
- Validate input fields (like Sulfur percentage or Silicon percentage) for appropriate floating point ranges.
- Prevent SQL injection by strictly using SQLAlchemy parameterized ORM queries.
- Prevent XSS by using framework-native rendering in React (all text values escaped).
