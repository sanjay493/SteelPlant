from datetime import date
from pydantic import BaseModel, Field

class BlastFurnaceReportBase(BaseModel):
    date: date
    furnace_id: str = Field(..., min_length=1, max_length=50)
    
    # Production and Fuel
    hot_metal_prod: float = Field(..., ge=0, description="Hot Metal Production in tons/day")
    slag_rate: float = Field(..., ge=0, description="Slag rate in kg/tHM")
    coke_rate: float = Field(..., ge=0, description="Coke rate in kg/tHM")
    cdi_rate: float = Field(..., ge=0, description="CDI rate in kg/tHM")
    nut_coke_rate: float = Field(..., ge=0, description="Nut coke rate in kg/tHM")
    
    # Operating Parameters
    o2_enrichment: float = Field(..., ge=0, le=100, description="Avg O2 enrichment %")
    hbt: float = Field(..., ge=0, description="Avg Hot Blast Temperature in °C")
    s_in_hm: float = Field(..., ge=0, le=10, description="Avg S in HM %")
    si_in_hm: float = Field(..., ge=0, le=10, description="Avg Si in HM %")
    
    # Burden Feedstock
    iron_ore_lump: float = Field(..., ge=0, description="Iron Ore Lump consumption in tons")
    sinter: float = Field(..., ge=0, description="Sinter consumption in tons")
    pellet: float = Field(..., ge=0, description="Pellet consumption in tons")
    fe_in_burden: float = Field(..., ge=0, le=100, description="Fe% in Burden")
    
    # Coke Quality
    m10: float = Field(..., ge=0, le=100, description="M10 in coke %")
    m40: float = Field(..., ge=0, le=100, description="M40 in coke %")
    coke_ash: float = Field(..., ge=0, le=100, description="Coke Ash %")

class BlastFurnaceReportCreate(BlastFurnaceReportBase):
    pass

class BlastFurnaceReportResponse(BlastFurnaceReportBase):
    id: int

    class Config:
        from_attributes = True
        orm_mode = True  # Pydantic v1 compatibility support
