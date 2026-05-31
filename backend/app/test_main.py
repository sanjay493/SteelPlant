import datetime
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import sys
import os

# Align Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.app.database import Base, get_db
from backend.app.main import app
from backend.app import models

# In-memory SQLite DB for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

from sqlalchemy.pool import StaticPool
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_create_report():
    report_data = {
        "date": "2026-05-31",
        "furnace_id": "BF-TEST",
        "hot_metal_prod": 6000.0,
        "slag_rate": 300.0,
        "coke_rate": 380.0,
        "cdi_rate": 150.0,
        "nut_coke_rate": 20.0,
        "o2_enrichment": 2.5,
        "hbt": 1100.0,
        "s_in_hm": 0.03,
        "si_in_hm": 0.6,
        "iron_ore_lump": 1200.0,
        "sinter": 7200.0,
        "pellet": 2400.0,
        "fe_in_burden": 60.0,
        "m10": 7.0,
        "m40": 84.0,
        "coke_ash": 11.5
    }
    
    # Create report
    response = client.post("/api/reports", json=report_data)
    assert response.status_code == 201
    data = response.json()
    assert data["furnace_id"] == "BF-TEST"
    assert data["hot_metal_prod"] == 6000.0
    
    # Try duplicate
    response_duplicate = client.post("/api/reports", json=report_data)
    assert response_duplicate.status_code == 400
    
    # Fetch report
    response_get = client.get("/api/reports?furnace_id=BF-TEST")
    assert response_get.status_code == 200
    reports = response_get.json()
    assert len(reports) == 1
    assert reports[0]["furnace_id"] == "BF-TEST"

def test_summary():
    reports = [
        {
            "date": "2026-05-30",
            "furnace_id": "BF-TEST",
            "hot_metal_prod": 5000.0,
            "slag_rate": 300.0,
            "coke_rate": 400.0,
            "cdi_rate": 100.0,
            "nut_coke_rate": 10.0,
            "o2_enrichment": 2.0,
            "hbt": 1000.0,
            "s_in_hm": 0.04,
            "si_in_hm": 0.7,
            "iron_ore_lump": 1000.0,
            "sinter": 6000.0,
            "pellet": 2000.0,
            "fe_in_burden": 58.0,
            "m10": 7.5,
            "m40": 83.0,
            "coke_ash": 12.0
        },
        {
            "date": "2026-05-31",
            "furnace_id": "BF-TEST",
            "hot_metal_prod": 6000.0,
            "slag_rate": 320.0,
            "coke_rate": 380.0,
            "cdi_rate": 150.0,
            "nut_coke_rate": 20.0,
            "o2_enrichment": 3.0,
            "hbt": 1100.0,
            "s_in_hm": 0.03,
            "si_in_hm": 0.5,
            "iron_ore_lump": 1200.0,
            "sinter": 7000.0,
            "pellet": 2500.0,
            "fe_in_burden": 60.0,
            "m10": 6.8,
            "m40": 85.0,
            "coke_ash": 11.0
        }
    ]
    for r in reports:
        client.post("/api/reports", json=r)
        
    response = client.get("/api/reports/summary?furnace_id=BF-TEST")
    assert response.status_code == 200
    summary = response.json()
    assert summary["count"] == 2
    assert summary["avg_hot_metal"] == 5500.0
    assert summary["avg_fuel_rate"] == 530.0  # average of (400+100+10) & (380+150+20)

def test_predictions():
    # Test Converter prediction
    response = client.post("/api/predict/converter?temp=1620&c_init=4.0&si_init=0.5&mn_init=0.2")
    assert response.status_code == 200
    data = response.json()
    assert "p_ppm" in data
    assert "s_ppm" in data
    
    # Test Coal blending
    response = client.post("/api/predict/coal-blending?prime_coke_pct=60&semi_soft_pct=20&imported_pct=20")
    assert response.status_code == 200
    data = response.json()
    assert "blend_cost_usd_ton" in data
    
    # Test Coal blending invalid sum
    response_invalid = client.post("/api/predict/coal-blending?prime_coke_pct=50&semi_soft_pct=20&imported_pct=20")
    assert response_invalid.status_code == 400
