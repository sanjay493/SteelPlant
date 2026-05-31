from datetime import date
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.models import BlastFurnaceReport
from backend.app import schemas

def get_reports(
    db: Session, 
    furnace_id: Optional[str] = None, 
    start_date: Optional[date] = None, 
    end_date: Optional[date] = None
) -> List[BlastFurnaceReport]:
    query = db.query(BlastFurnaceReport)
    if furnace_id:
        query = query.filter(BlastFurnaceReport.furnace_id == furnace_id)
    if start_date:
        query = query.filter(BlastFurnaceReport.date >= start_date)
    if end_date:
        query = query.filter(BlastFurnaceReport.date <= end_date)
    return query.order_by(BlastFurnaceReport.date.asc()).all()

def create_report(db: Session, report: schemas.BlastFurnaceReportCreate) -> BlastFurnaceReport:
    db_report = BlastFurnaceReport(
        date=report.date,
        furnace_id=report.furnace_id,
        hot_metal_prod=report.hot_metal_prod,
        slag_rate=report.slag_rate,
        coke_rate=report.coke_rate,
        cdi_rate=report.cdi_rate,
        nut_coke_rate=report.nut_coke_rate,
        o2_enrichment=report.o2_enrichment,
        hbt=report.hbt,
        s_in_hm=report.s_in_hm,
        si_in_hm=report.si_in_hm,
        iron_ore_lump=report.iron_ore_lump,
        sinter=report.sinter,
        pellet=report.pellet,
        fe_in_burden=report.fe_in_burden,
        m10=report.m10,
        m40=report.m40,
        coke_ash=report.coke_ash
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return db_report

def get_dashboard_summary(
    db: Session,
    furnace_id: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
) -> Dict[str, Any]:
    query = db.query(
        func.count(BlastFurnaceReport.id).label("count"),
        func.sum(BlastFurnaceReport.hot_metal_prod).label("total_hot_metal"),
        func.avg(BlastFurnaceReport.hot_metal_prod).label("avg_hot_metal"),
        func.avg(BlastFurnaceReport.slag_rate).label("avg_slag_rate"),
        func.avg(BlastFurnaceReport.coke_rate).label("avg_coke_rate"),
        func.avg(BlastFurnaceReport.cdi_rate).label("avg_cdi_rate"),
        func.avg(BlastFurnaceReport.nut_coke_rate).label("avg_nut_coke_rate"),
        func.avg(BlastFurnaceReport.o2_enrichment).label("avg_o2_enrichment"),
        func.avg(BlastFurnaceReport.hbt).label("avg_hbt"),
        func.avg(BlastFurnaceReport.s_in_hm).label("avg_s_in_hm"),
        func.avg(BlastFurnaceReport.si_in_hm).label("avg_si_in_hm"),
        func.avg(BlastFurnaceReport.coke_ash).label("avg_coke_ash"),
        func.avg(BlastFurnaceReport.fe_in_burden).label("avg_fe_in_burden")
    )
    
    if furnace_id:
        query = query.filter(BlastFurnaceReport.furnace_id == furnace_id)
    if start_date:
        query = query.filter(BlastFurnaceReport.date >= start_date)
    if end_date:
        query = query.filter(BlastFurnaceReport.date <= end_date)
        
    result = query.first()
    
    avg_fuel_rate = 0.0
    if result.avg_coke_rate is not None:
        avg_fuel_rate += result.avg_coke_rate
    if result.avg_cdi_rate is not None:
        avg_fuel_rate += result.avg_cdi_rate
    if result.avg_nut_coke_rate is not None:
        avg_fuel_rate += result.avg_nut_coke_rate
        
    return {
        "count": result.count or 0,
        "total_hot_metal": float(result.total_hot_metal) if result.total_hot_metal is not None else 0.0,
        "avg_hot_metal": float(result.avg_hot_metal) if result.avg_hot_metal is not None else 0.0,
        "avg_slag_rate": float(result.avg_slag_rate) if result.avg_slag_rate is not None else 0.0,
        "avg_coke_rate": float(result.avg_coke_rate) if result.avg_coke_rate is not None else 0.0,
        "avg_cdi_rate": float(result.avg_cdi_rate) if result.avg_cdi_rate is not None else 0.0,
        "avg_nut_coke_rate": float(result.avg_nut_coke_rate) if result.avg_nut_coke_rate is not None else 0.0,
        "avg_fuel_rate": float(avg_fuel_rate),
        "avg_o2_enrichment": float(result.avg_o2_enrichment) if result.avg_o2_enrichment is not None else 0.0,
        "avg_hbt": float(result.avg_hbt) if result.avg_hbt is not None else 0.0,
        "avg_s_in_hm": float(result.avg_s_in_hm) if result.avg_s_in_hm is not None else 0.0,
        "avg_si_in_hm": float(result.avg_si_in_hm) if result.avg_si_in_hm is not None else 0.0,
        "avg_coke_ash": float(result.avg_coke_ash) if result.avg_coke_ash is not None else 0.0,
        "avg_fe_in_burden": float(result.avg_fe_in_burden) if result.avg_fe_in_burden is not None else 0.0,
    }
