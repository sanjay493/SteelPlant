import datetime
import random
from sqlalchemy.orm import Session
from backend.app.database import engine, Base, SessionLocal
from backend.app.models import BlastFurnaceReport

def seed_db():
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        if db.query(BlastFurnaceReport).first() is not None:
            print("Database already seeded.")
            return
        
        print("Seeding database with mock blast furnace data...")
        
        furnaces = ["BF-1", "BF-2", "BF-3"]
        today = datetime.date.today()
        
        # Generate 30 days of history for each furnace
        for day_offset in range(30, -1, -1):
            report_date = today - datetime.timedelta(days=day_offset)
            
            for furnace in furnaces:
                furnace_offset = 0 if furnace == "BF-1" else (250 if furnace == "BF-2" else -200)
                
                hot_metal_prod = round(random.uniform(5000, 7500) + furnace_offset, 1)
                slag_rate = round(random.uniform(280, 320), 1)
                coke_rate = round(random.uniform(360, 420) - (furnace_offset * 0.005), 1)
                cdi_rate = round(random.uniform(120, 170), 1)
                nut_coke_rate = round(random.uniform(15, 35), 1)
                
                o2_enrichment = round(random.uniform(1.8, 4.2), 2)
                hbt = round(random.uniform(1050, 1180), 1)
                s_in_hm = round(random.uniform(0.02, 0.045), 3)
                si_in_hm = round(random.uniform(0.45, 0.85), 2)
                
                fe_in_burden = round(random.uniform(58.0, 62.0), 2)
                sinter = round(hot_metal_prod * random.uniform(1.0, 1.2), 1)
                pellet = round(hot_metal_prod * random.uniform(0.3, 0.45), 1)
                iron_ore_lump = round(hot_metal_prod * random.uniform(0.15, 0.25), 1)
                
                m10 = round(random.uniform(6.0, 7.8), 2)
                m40 = round(random.uniform(82.0, 86.5), 1)
                coke_ash = round(random.uniform(10.5, 12.8), 2)
                
                report = BlastFurnaceReport(
                    date=report_date,
                    furnace_id=furnace,
                    hot_metal_prod=hot_metal_prod,
                    slag_rate=slag_rate,
                    coke_rate=coke_rate,
                    cdi_rate=cdi_rate,
                    nut_coke_rate=nut_coke_rate,
                    o2_enrichment=o2_enrichment,
                    hbt=hbt,
                    s_in_hm=s_in_hm,
                    si_in_hm=si_in_hm,
                    iron_ore_lump=iron_ore_lump,
                    sinter=sinter,
                    pellet=pellet,
                    fe_in_burden=fe_in_burden,
                    m10=m10,
                    m40=m40,
                    coke_ash=coke_ash
                )
                db.add(report)
                
        db.commit()
        print("Seeding completed successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
