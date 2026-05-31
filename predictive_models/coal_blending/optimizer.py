"""
Coal Blending Optimizer Stub
Calculates the optimal cost and quality metrics for coke production
based on coking coal feed ratios (Prime, Semi-Soft, Imported Hard Coal).
"""

class CoalBlendingOptimizer:
    def __init__(self):
        # Database of coal characteristics
        self.coal_types = {
            "prime_hard": {
                "name": "Prime Hard Coking Coal",
                "cost_usd_ton": 320.0,
                "ash_pct": 10.2,
                "volatile_matter_pct": 22.0,
                "m40_contribution": 0.85,
                "m10_contribution": 0.05
            },
            "semi_soft": {
                "name": "Semi-Soft Coking Coal",
                "cost_usd_ton": 210.0,
                "ash_pct": 8.5,
                "volatile_matter_pct": 34.0,
                "m40_contribution": 0.40,
                "m10_contribution": 0.18
            },
            "imported": {
                "name": "Imported Hard Coking Coal",
                "cost_usd_ton": 280.0,
                "ash_pct": 11.5,
                "volatile_matter_pct": 20.0,
                "m40_contribution": 0.80,
                "m10_contribution": 0.07
            }
        }

    def evaluate_blend(self, prime_pct: float, semi_soft_pct: float, imported_pct: float) -> dict:
        """
        Evaluates a coking coal blend composition and outputs predicted coke characteristics.
        """
        total = prime_pct + semi_soft_pct + imported_pct
        if abs(total - 100.0) > 0.1:
            raise ValueError(f"Blend ratios must sum to 100. Current sum is: {total}%")
            
        p_ratio = prime_pct / 100.0
        s_ratio = semi_soft_pct / 100.0
        i_ratio = imported_pct / 100.0
        
        # Calculate weighted cost
        blend_cost = (p_ratio * self.coal_types["prime_hard"]["cost_usd_ton"] + 
                      s_ratio * self.coal_types["semi_soft"]["cost_usd_ton"] + 
                      i_ratio * self.coal_types["imported"]["cost_usd_ton"])
                      
        # Calculate weighted ash (coke ash is typically higher than coal ash due to volatile loss, factor of ~1.3)
        coke_yield_factor = 1.3
        coal_ash = (p_ratio * self.coal_types["prime_hard"]["ash_pct"] + 
                    s_ratio * self.coal_types["semi_soft"]["ash_pct"] + 
                    i_ratio * self.coal_types["imported"]["ash_pct"])
        predicted_coke_ash = coal_ash * coke_yield_factor
        
        # Predict strength indices M40 & M10 based on interactions
        # Prime and imported coals provide structure. Semi-soft is filler.
        predicted_m40 = 85.0 + (prime_pct * 0.03) + (imported_pct * 0.02) - (semi_soft_pct * 0.08)
        predicted_m10 = 7.2 - (prime_pct * 0.015) - (imported_pct * 0.01) + (semi_soft_pct * 0.025)
        
        # Determine classification
        is_premium = predicted_m40 >= 82.0 and predicted_m10 <= 7.5 and predicted_coke_ash <= 12.5
        
        return {
            "blend_cost_usd_ton": round(blend_cost, 2),
            "predicted_coke_ash_pct": round(predicted_coke_ash, 2),
            "predicted_m40": round(predicted_m40, 1),
            "predicted_m10": round(predicted_m10, 2),
            "grade": "Blast Furnace Premium Coking Grade" if is_premium else "Standard Auxiliary Utility Grade"
        }
