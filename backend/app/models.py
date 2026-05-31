from sqlalchemy import Column, Integer, Float, String, Date
from backend.app.database import Base

class BlastFurnaceReport(Base):
    __tablename__ = "blast_furnace_reports"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, index=True, nullable=False)
    furnace_id = Column(String, index=True, nullable=False)
    
    # Production and Fuel
    hot_metal_prod = Column(Float, nullable=False)      # tons/day
    slag_rate = Column(Float, nullable=False)           # kg/tHM
    coke_rate = Column(Float, nullable=False)           # kg/tHM
    cdi_rate = Column(Float, nullable=False)            # Coal Dust Injection rate, kg/tHM
    nut_coke_rate = Column(Float, nullable=False)       # kg/tHM
    
    # Operating Parameters
    o2_enrichment = Column(Float, nullable=False)       # Avg O2 enrichment %
    hbt = Column(Float, nullable=False)                 # Hot Blast Temperature °C
    s_in_hm = Column(Float, nullable=False)             # Sulfur in Hot Metal %
    si_in_hm = Column(Float, nullable=False)            # Silicon in Hot Metal %
    
    # Burden Consumption and Quality
    iron_ore_lump = Column(Float, nullable=False)       # tons/day
    sinter = Column(Float, nullable=False)              # tons/day
    pellet = Column(Float, nullable=False)              # tons/day
    fe_in_burden = Column(Float, nullable=False)        # Fe % in burden
    
    # Coke Quality
    m10 = Column(Float, nullable=False)                 # M10 coke strength %
    m40 = Column(Float, nullable=False)                 # M40 coke strength %
    coke_ash = Column(Float, nullable=False)            # Coke Ash %
