import logging
from datetime import date
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn

from backend.app.database import engine, Base, get_db
from backend.app import models, schemas, crud

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Steel Plant Performance and Predictive Modeling API",
    description="Backend API for monitoring Blast Furnace performance and hosting stubs for steel plant predictive models.",
    version="1.0.0"
)

# CORS configuration - Allow only local Next.js frontend
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# --- Blast Furnace Endpoints ---

@app.get("/api/furnaces", response_model=List[str])
def get_active_furnaces(db: Session = Depends(get_db)):
    """List unique active blast furnace names in the records."""
    try:
        results = db.query(models.BlastFurnaceReport.furnace_id).distinct().all()
        return [r[0] for r in results]
    except Exception as e:
        logger.error(f"Error querying furnaces: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching blast furnace IDs."
        )

@app.get("/api/reports", response_model=List[schemas.BlastFurnaceReportResponse])
def read_reports(
    furnace_id: Optional[str] = Query(None, min_length=1, max_length=50),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db)
):
    """Retrieve historical daily blast furnace reports with optional filtering."""
    try:
        return crud.get_reports(db, furnace_id=furnace_id, start_date=start_date, end_date=end_date)
    except Exception as e:
        logger.error(f"Error fetching reports: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while retrieving performance reports."
        )

@app.post("/api/reports", response_model=schemas.BlastFurnaceReportResponse, status_code=status.HTTP_201_CREATED)
def create_daily_report(report: schemas.BlastFurnaceReportCreate, db: Session = Depends(get_db)):
    """Submit a daily blast furnace performance report."""
    try:
        # Check if report already exists for this date and furnace
        existing = db.query(models.BlastFurnaceReport).filter(
            models.BlastFurnaceReport.furnace_id == report.furnace_id,
            models.BlastFurnaceReport.date == report.date
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"A report already exists for {report.furnace_id} on {report.date}."
            )
        return crud.create_report(db, report)
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error creating report: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while storing the daily report."
        )

@app.get("/api/reports/summary")
def get_reports_summary(
    furnace_id: Optional[str] = Query(None, min_length=1, max_length=50),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db)
):
    """Retrieve aggregated dashboard metrics (total hot metal, average rates, etc.)."""
    try:
        return crud.get_dashboard_summary(db, furnace_id=furnace_id, start_date=start_date, end_date=end_date)
    except Exception as e:
        logger.error(f"Error compiling summary: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while generating dashboard summaries."
        )

# --- Predictive Models Stubs ---

@app.post("/api/predict/converter")
def predict_converter_chemistry(
    temp: float = Query(..., ge=1500, le=1750, description="Converter temperature in °C"),
    c_init: float = Query(..., ge=3.0, le=4.5, description="Initial Carbon %"),
    si_init: float = Query(..., ge=0.1, le=1.0, description="Initial Silicon %"),
    mn_init: float = Query(..., ge=0.05, le=0.5, description="Initial Manganese %")
):
    """
    Converter Drop Sensor Prediction Model Stub.
    Predicts trace elements in parts-per-million (ppm) based on chemical/thermal indicators.
    """
    # Simulated thermal-chemical regression model
    temp_factor = (temp - 1600) / 100.0
    
    p_ppm = max(5, int(15.0 + 10.0 * c_init - 5.0 * si_init + 8.0 * temp_factor))
    s_ppm = max(5, int(20.0 + 12.0 * mn_init + 4.0 * temp_factor))
    c_ppm = max(10, int(80.0 - 20.0 * temp_factor))
    h_ppm = max(1, round(2.5 + 1.2 * temp_factor, 2))
    
    return {
        "p_ppm": p_ppm,
        "s_ppm": s_ppm,
        "c_ppm": c_ppm,
        "h_ppm": h_ppm,
        "model_confidence": "94.2% (Simulated RF Model)"
    }

@app.post("/api/predict/reheating")
def predict_reheating_furnace(
    slab_thickness: float = Query(..., ge=150, le=300, description="Slab thickness in mm"),
    entry_temp: float = Query(..., ge=20, le=800, description="Slab entry temperature in °C"),
    target_temp: float = Query(..., ge=1150, le=1280, description="Target discharge temperature in °C"),
    zone_1_temp: float = Query(..., ge=1100, le=1350, description="Preheating zone temperature in °C"),
    zone_2_temp: float = Query(..., ge=1150, le=1350, description="Heating zone temperature in °C"),
    zone_3_temp: float = Query(..., ge=1200, le=1350, description="Soaking zone temperature in °C")
):
    """
    Reheating Furnace Temperature Control & Gas Flow Predictor Stub.
    Simulates core slab heating gradients and optimizes fuel gas intake.
    """
    avg_zone_temp = (zone_1_temp + zone_2_temp + zone_3_temp) / 3.0
    heating_time_min = round((slab_thickness / 200.0) * (target_temp - entry_temp) / (avg_zone_temp - target_temp + 50.0) * 120.0, 1)
    heating_time_min = max(30.0, heating_time_min)
    
    surface_temp = round(target_temp + 8.5 - (0.01 * slab_thickness), 1)
    core_temp = round(target_temp - 12.0 - (0.05 * slab_thickness), 1)
    
    heat_required = (target_temp - entry_temp) * slab_thickness * 0.45
    gas_flow_rate = round(heat_required * 0.08, 1)
    
    return {
        "predicted_heating_time_min": heating_time_min,
        "predicted_surface_temp": surface_temp,
        "predicted_core_temp": core_temp,
        "recommended_gas_flow_rate_nm3_hr": gas_flow_rate,
        "thermal_uniformity": "Optimal" if (surface_temp - core_temp) < 30 else "High Gradient (Adjust Zone 3)"
    }

@app.post("/api/predict/coal-blending")
def optimize_coal_blending(
    prime_coke_pct: float = Query(..., ge=0, le=100, description="Prime Hard Coking Coal %"),
    semi_soft_pct: float = Query(..., ge=0, le=100, description="Semi-Soft Coking Coal %"),
    imported_pct: float = Query(..., ge=0, le=100, description="Imported Hard Coking Coal %")
):
    """
    Coal Blending Optimization Model Stub.
    Calculates cost, ash percent, and mechanical strength indexes (M40, M10) for coke production.
    """
    total_pct = prime_coke_pct + semi_soft_pct + imported_pct
    if abs(total_pct - 100.0) > 0.01:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Blend percentages must sum to 100%. Current sum: {total_pct}%"
        )
        
    cost_prime = 320.0
    cost_semi_soft = 210.0
    cost_imported = 280.0
    
    blend_cost = round(
        (prime_coke_pct * cost_prime + semi_soft_pct * cost_semi_soft + imported_pct * cost_imported) / 100.0, 
        2
    )
    
    ash_prime = 10.2
    ash_semi_soft = 8.5
    ash_imported = 11.5
    predicted_ash = round(
        (prime_coke_pct * ash_prime + semi_soft_pct * ash_semi_soft + imported_pct * ash_imported) / 100.0,
        2
    )
    
    predicted_m40 = round(85.0 + (prime_coke_pct * 0.03) + (imported_pct * 0.02) - (semi_soft_pct * 0.08), 1)
    predicted_m10 = round(7.2 - (prime_coke_pct * 0.015) - (imported_pct * 0.01) + (semi_soft_pct * 0.025), 2)
    
    return {
        "blend_cost_usd_ton": blend_cost,
        "predicted_coke_ash_pct": predicted_ash,
        "predicted_m40_strength": predicted_m40,
        "predicted_m10_abrasion": predicted_m10,
        "classification": "Premium Grade" if (predicted_m40 >= 82 and predicted_m10 <= 7.5) else "Utility Grade"
    }

@app.get("/api/predict/maintenance")
def predict_maintenance(furnace_id: str = Query(..., min_length=1, max_length=50)):
    """
    Blast Furnace Assets Predictive Maintenance Stub.
    Calculates wear levels and risk of failure for tuyeres, tapholes, and hot stoves.
    """
    val_seed = sum(ord(c) for c in furnace_id)
    
    tuyeres_wear = round(50.0 + (val_seed % 35), 1)
    stoves_clogging = round(30.0 + (val_seed % 45), 1)
    taphole_erosion = round(20.0 + (val_seed % 65), 1)
    
    max_wear = max(tuyeres_wear, stoves_clogging, taphole_erosion)
    
    days_to_maintenance = int(180 * (1 - (max_wear / 100.0)))
    days_to_maintenance = max(3, days_to_maintenance)
    
    status_label = "Optimal"
    if max_wear > 80:
        status_label = "CRITICAL"
    elif max_wear > 60:
        status_label = "WARNING"
        
    return {
        "furnace_id": furnace_id,
        "assets_health": {
            "tuyeres_water_cooling_wear_pct": tuyeres_wear,
            "hot_blast_stoves_refractory_wear_pct": stoves_clogging,
            "taphole_clay_erosion_pct": taphole_erosion
        },
        "days_until_next_shutdown_required": days_to_maintenance,
        "system_status": status_label,
        "suggested_action": "Schedule inspection immediately" if status_label == "CRITICAL" else (
            "Monitor parameters and schedule during routine outage" if status_label == "WARNING" else "Continue normal operations"
        )
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
