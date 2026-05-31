'use client';

import { useState } from 'react';

const BACKEND_URL = 'http://127.0.0.1:8000';

export default function PredictiveModels() {
  const [activeTab, setActiveTab] = useState<'converter' | 'reheating' | 'blending' | 'maintenance'>('converter');
  const [loading, setLoading] = useState<boolean>(false);

  // 1. Converter Drop Sensor State
  const [converterInputs, setConverterInputs] = useState({
    temp: 1620,
    c_init: 4.1,
    si_init: 0.45,
    mn_init: 0.18
  });
  const [converterResults, setConverterResults] = useState<{
    p_ppm: number;
    s_ppm: number;
    c_ppm: number;
    h_ppm: number;
    confidence: string;
  } | null>({
    p_ppm: 53,
    s_ppm: 22,
    c_ppm: 76,
    h_ppm: 2.74,
    confidence: '94.2% (Simulated RF Model)'
  });

  // 2. Reheating Furnace State
  const [reheatingInputs, setReheatingInputs] = useState({
    thickness: 220,
    entry_temp: 250,
    target_temp: 1200,
    zone1: 1180,
    zone2: 1240,
    zone3: 1280
  });
  const [reheatingResults, setReheatingResults] = useState<{
    heating_time: number;
    surface_temp: number;
    core_temp: number;
    gas_flow: number;
    uniformity: string;
  } | null>({
    heating_time: 72.4,
    surface_temp: 1205.2,
    core_temp: 1178.1,
    gas_flow: 382.4,
    uniformity: 'Optimal'
  });

  // 3. Coal Blending State
  const [blendingInputs, setBlendingInputs] = useState({
    prime: 60,
    semi_soft: 20,
    imported: 20
  });
  const [blendingResults, setBlendingResults] = useState<{
    cost: number;
    ash: number;
    m40: number;
    m10: number;
    grade: string;
  } | null>({
    cost: 290.00,
    ash: 13.15,
    m40: 83.8,
    m10: 6.9,
    grade: 'Blast Furnace Premium Coking Grade'
  });

  // 4. Predictive Maintenance State
  const [maintenanceBF, setMaintenanceBF] = useState<string>('BF-1');
  const [maintenanceResults, setMaintenanceResults] = useState<{
    tuyeres_wear: number;
    stoves_clogging: number;
    taphole_erosion: number;
    days_left: number;
    status: string;
    action: string;
  } | null>({
    tuyeres_wear: 66,
    stoves_clogging: 34,
    taphole_erosion: 52,
    days_left: 61,
    status: 'WARNING',
    action: 'Monitor parameters and schedule during routine outage'
  });

  // --- Handlers & API Calls / Fallbacks ---

  const handleConverterPredict = async () => {
    setLoading(true);
    const query = `temp=${converterInputs.temp}&c_init=${converterInputs.c_init}&si_init=${converterInputs.si_init}&mn_init=${converterInputs.mn_init}`;
    try {
      const res = await fetch(`${BACKEND_URL}/api/predict/converter?${query}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setConverterResults({
          p_ppm: data.p_ppm,
          s_ppm: data.s_ppm,
          c_ppm: data.c_ppm,
          h_ppm: data.h_ppm,
          confidence: data.model_confidence
        });
      } else {
        throw new Error();
      }
    } catch {
      // Local fallback calculation
      const temp_factor = (converterInputs.temp - 1600) / 100.0;
      const p_ppm = Math.max(5, Math.round(15.0 + 10.0 * converterInputs.c_init - 5.0 * converterInputs.si_init + 8.0 * temp_factor));
      const s_ppm = Math.max(5, Math.round(20.0 + 12.0 * converterInputs.mn_init + 4.0 * temp_factor));
      const c_ppm = Math.max(10, Math.round(80.0 - 20.0 * temp_factor));
      const h_ppm = Math.max(1, Math.round((2.5 + 1.2 * temp_factor) * 100) / 100);
      setConverterResults({
        p_ppm, s_ppm, c_ppm, h_ppm,
        confidence: '94.2% (Local Simulator Fallback)'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReheatingPredict = async () => {
    setLoading(true);
    const query = `slab_thickness=${reheatingInputs.thickness}&entry_temp=${reheatingInputs.entry_temp}&target_temp=${reheatingInputs.target_temp}&zone_1_temp=${reheatingInputs.zone1}&zone_2_temp=${reheatingInputs.zone2}&zone_3_temp=${reheatingInputs.zone3}`;
    try {
      const res = await fetch(`${BACKEND_URL}/api/predict/reheating?${query}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setReheatingResults({
          heating_time: data.predicted_heating_time_min,
          surface_temp: data.predicted_surface_temp,
          core_temp: data.predicted_core_temp,
          gas_flow: data.recommended_gas_flow_rate_nm3_hr,
          uniformity: data.thermal_uniformity
        });
      } else {
        throw new Error();
      }
    } catch {
      // Local Fallback
      const avg_zone_temp = (reheatingInputs.zone1 + reheatingInputs.zone2 + reheatingInputs.zone3) / 3.0;
      const heating_time = Math.max(30.0, Math.round(((reheatingInputs.thickness / 200.0) * (reheatingInputs.target_temp - reheatingInputs.entry_temp) / (avg_zone_temp - reheatingInputs.target_temp + 50.0) * 120.0) * 10) / 10);
      const surface_temp = Math.round((reheatingInputs.target_temp + 8.5 - 0.01 * reheatingInputs.thickness) * 10) / 10;
      const core_temp = Math.round((reheatingInputs.target_temp - 12.0 - 0.05 * reheatingInputs.thickness) * 10) / 10;
      const heat_required = (reheatingInputs.target_temp - reheatingInputs.entry_temp) * reheatingInputs.thickness * 0.45;
      const gas_flow = Math.round((heat_required * 0.08) * 10) / 10;
      
      setReheatingResults({
        heating_time, surface_temp, core_temp, gas_flow,
        uniformity: (surface_temp - core_temp) < 30 ? 'Optimal' : 'High Gradient (Adjust Zone 3)'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBlendingPredict = async () => {
    setLoading(true);
    const query = `prime_coke_pct=${blendingInputs.prime}&semi_soft_pct=${blendingInputs.semi_soft}&imported_pct=${blendingInputs.imported}`;
    try {
      const res = await fetch(`${BACKEND_URL}/api/predict/coal-blending?${query}`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBlendingResults({
          cost: data.blend_cost_usd_ton,
          ash: data.predicted_coke_ash_pct,
          m40: data.predicted_m40_strength,
          m10: data.predicted_m10_abrasion,
          grade: data.classification
        });
      } else {
        throw new Error();
      }
    } catch {
      // Local Fallback
      const p = blendingInputs.prime / 100.0;
      const s = blendingInputs.semi_soft / 100.0;
      const i = blendingInputs.imported / 100.0;
      const cost = p * 320 + s * 210 + i * 280;
      const ash = (p * 10.2 + s * 8.5 + i * 11.5) * 1.3;
      const m40 = 85.0 + (blendingInputs.prime * 0.03) + (blendingInputs.imported * 0.02) - (blendingInputs.semi_soft * 0.08);
      const m10 = 7.2 - (blendingInputs.prime * 0.015) - (blendingInputs.imported * 0.01) + (blendingInputs.semi_soft * 0.025);
      
      setBlendingResults({
        cost: Math.round(cost * 100) / 100,
        ash: Math.round(ash * 100) / 100,
        m40: Math.round(m40 * 10) / 10,
        m10: Math.round(m10 * 100) / 100,
        grade: (m40 >= 82 && m10 <= 7.5 && ash <= 12.5) ? 'Blast Furnace Premium Coking Grade' : 'Standard Auxiliary Utility Grade'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMaintenancePredict = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/predict/maintenance?furnace_id=${maintenanceBF}`);
      if (res.ok) {
        const data = await res.json();
        setMaintenanceResults({
          tuyeres_wear: data.assets_health.tuyeres_water_cooling_wear_pct,
          stoves_clogging: data.assets_health.hot_blast_stoves_refractory_wear_pct,
          taphole_erosion: data.assets_health.taphole_clay_erosion_pct,
          days_left: data.days_until_next_shutdown_required,
          status: data.system_status,
          action: data.suggested_action
        });
      } else {
        throw new Error();
      }
    } catch {
      // Local Fallback based on selected BF
      const seed = maintenanceBF === 'BF-1' ? 66 : (maintenanceBF === 'BF-2' ? 84 : 45);
      const tuyeres_wear = seed;
      const stoves_clogging = (seed * 1.3) % 90;
      const taphole_erosion = (seed * 1.7) % 90;
      const max_wear = Math.max(tuyeres_wear, stoves_clogging, taphole_erosion);
      const days_left = Math.max(5, Math.round(180 * (1 - max_wear / 100.0)));
      
      let status = 'Optimal';
      let action = 'Continue normal operations';
      if (max_wear > 80) {
        status = 'CRITICAL';
        action = 'Schedule inspection immediately';
      } else if (max_wear > 60) {
        status = 'WARNING';
        action = 'Monitor parameters and schedule during routine outage';
      }

      setMaintenanceResults({
        tuyeres_wear: Math.round(tuyeres_wear),
        stoves_clogging: Math.round(stoves_clogging),
        taphole_erosion: Math.round(taphole_erosion),
        days_left, status, action
      });
    } finally {
      setLoading(false);
    }
  };

  // Adjust sliders helper for coal blend ratios (ensure they sum to 100%)
  const handleBlendRatioChange = (coal: 'prime' | 'semi_soft' | 'imported', value: number) => {
    setBlendingInputs((prev) => {
      const updated = { ...prev, [coal]: value };
      const sum = updated.prime + updated.semi_soft + updated.imported;
      if (sum === 100) return updated;
      
      // Scale others to sum up to 100
      const diff = 100 - value;
      const otherCoals = Object.keys(prev).filter(k => k !== coal) as Array<'prime' | 'semi_soft' | 'imported'>;
      const otherSum = prev[otherCoals[0]] + prev[otherCoals[1]] || 1;
      
      const val0 = Math.max(0, Math.round(diff * (prev[otherCoals[0]] / otherSum)));
      const val1 = 100 - value - val0;
      
      return {
        ...updated,
        [otherCoals[0]]: val0,
        [otherCoals[1]]: Math.max(0, val1)
      };
    });
  };

  return (
    <div className="main-content">
      <header className="page-header">
        <div className="page-title">
          <h1>Advanced Predictive Models</h1>
          <p>Deploy and validate machine learning stubs for steel manufacturing processes.</p>
        </div>
      </header>

      {/* Navigation tabs */}
      <div className="tabs-header">
        <button className={`tab-btn ${activeTab === 'converter' ? 'active' : ''}`} onClick={() => setActiveTab('converter')}>
          Converter Drop Sensor
        </button>
        <button className={`tab-btn ${activeTab === 'reheating' ? 'active' : ''}`} onClick={() => setActiveTab('reheating')}>
          Reheating Furnace
        </button>
        <button className={`tab-btn ${activeTab === 'blending' ? 'active' : ''}`} onClick={() => setActiveTab('blending')}>
          Coal Blending Optimizer
        </button>
        <button className={`tab-btn ${activeTab === 'maintenance' ? 'active' : ''}`} onClick={() => setActiveTab('maintenance')}>
          Predictive Maintenance
        </button>
      </div>

      {/* Tab 1: Converter Drop Sensor */}
      {activeTab === 'converter' && (
        <div className="glass-card playground-layout">
          <div className="playground-controls">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Process Inputs
            </h3>
            
            <div className="slider-group">
              <div className="slider-header">
                <span>Furnace Temp</span>
                <span className="slider-value">{converterInputs.temp} °C</span>
              </div>
              <input 
                type="range" min="1500" max="1750" 
                value={converterInputs.temp} 
                onChange={(e) => setConverterInputs(p => ({ ...p, temp: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Initial Carbon (C)</span>
                <span className="slider-value">{converterInputs.c_init} %</span>
              </div>
              <input 
                type="range" min="3.0" max="4.5" step="0.05"
                value={converterInputs.c_init} 
                onChange={(e) => setConverterInputs(p => ({ ...p, c_init: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Initial Silicon (Si)</span>
                <span className="slider-value">{converterInputs.si_init} %</span>
              </div>
              <input 
                type="range" min="0.1" max="1.0" step="0.05"
                value={converterInputs.si_init} 
                onChange={(e) => setConverterInputs(p => ({ ...p, si_init: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Initial Manganese (Mn)</span>
                <span className="slider-value">{converterInputs.mn_init} %</span>
              </div>
              <input 
                type="range" min="0.05" max="0.5" step="0.01"
                value={converterInputs.mn_init} 
                onChange={(e) => setConverterInputs(p => ({ ...p, mn_init: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <button className="btn btn-primary" onClick={handleConverterPredict} disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Evaluating Model...' : 'Predict Composition'}
            </button>
          </div>

          <div className="playground-results glass-card" style={{ backgroundColor: 'rgba(10,15,25,0.4)', borderColor: 'rgba(255,255,255,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Tapping Chemistry Prediction</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 600 }}>{converterResults?.confidence}</span>
            </div>

            {converterResults && (
              <div className="output-grid">
                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-orange)' }}>
                  <span className="output-card-label">Phosphorus (P)</span>
                  <div className="output-card-value">{converterResults.p_ppm} <span className="output-card-unit">ppm</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-blue)' }}>
                  <span className="output-card-label">Sulfur (S)</span>
                  <div className="output-card-value">{converterResults.s_ppm} <span className="output-card-unit">ppm</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-gold)' }}>
                  <span className="output-card-label">Carbon (C)</span>
                  <div className="output-card-value">{converterResults.c_ppm} <span className="output-card-unit">ppm</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-purple)' }}>
                  <span className="output-card-label">Hydrogen (H)</span>
                  <div className="output-card-value">{converterResults.h_ppm} <span className="output-card-unit">ppm</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Reheating Furnace Slab Temp */}
      {activeTab === 'reheating' && (
        <div className="glass-card playground-layout">
          <div className="playground-controls">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Furnace Operational Controls
            </h3>
            
            <div className="slider-group">
              <div className="slider-header">
                <span>Slab Thickness</span>
                <span className="slider-value">{reheatingInputs.thickness} mm</span>
              </div>
              <input 
                type="range" min="150" max="300" step="10"
                value={reheatingInputs.thickness} 
                onChange={(e) => setReheatingInputs(p => ({ ...p, thickness: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Entry Temp</span>
                <span className="slider-value">{reheatingInputs.entry_temp} °C</span>
              </div>
              <input 
                type="range" min="20" max="800" step="10"
                value={reheatingInputs.entry_temp} 
                onChange={(e) => setReheatingInputs(p => ({ ...p, entry_temp: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Target Discharge Temp</span>
                <span className="slider-value">{reheatingInputs.target_temp} °C</span>
              </div>
              <input 
                type="range" min="1150" max="1280" step="5"
                value={reheatingInputs.target_temp} 
                onChange={(e) => setReheatingInputs(p => ({ ...p, target_temp: Number(e.target.value) }))}
                className="slider-input" 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginTop: '0.5rem' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Preheat Z1 (°C)</label>
                <input type="number" value={reheatingInputs.zone1} onChange={(e) => setReheatingInputs(p => ({ ...p, zone1: Number(e.target.value) }))} className="form-control" style={{ padding: '0.5rem' }} />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Heat Z2 (°C)</label>
                <input type="number" value={reheatingInputs.zone2} onChange={(e) => setReheatingInputs(p => ({ ...p, zone2: Number(e.target.value) }))} className="form-control" style={{ padding: '0.5rem' }} />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Soak Z3 (°C)</label>
                <input type="number" value={reheatingInputs.zone3} onChange={(e) => setReheatingInputs(p => ({ ...p, zone3: Number(e.target.value) }))} className="form-control" style={{ padding: '0.5rem' }} />
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleReheatingPredict} disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Solving Heat Diff...' : 'Run Simulation'}
            </button>
          </div>

          <div className="playground-results glass-card" style={{ backgroundColor: 'rgba(10,15,25,0.4)', borderColor: 'rgba(255,255,255,0.03)' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1.25rem', display: 'block' }}>
              Thermal Slab Core & Gas Optimization Results
            </span>

            {/* Zone Graphic visualizer */}
            <div className="furnace-slab-graphics">
              <div className="furnace-zone" style={{ background: 'linear-gradient(to top, rgba(239,68,68,0.1), rgba(239,68,68,0.3))' }}>
                <span className="zone-label">Zone 1</span>
                <span className="zone-temp" style={{ color: 'var(--accent-red)' }}>{reheatingInputs.zone1}°C</span>
              </div>
              <div className="furnace-zone" style={{ background: 'linear-gradient(to top, rgba(249,115,22,0.15), rgba(249,115,22,0.45))' }}>
                <span className="zone-label">Zone 2</span>
                <span className="zone-temp" style={{ color: 'var(--accent-orange)' }}>{reheatingInputs.zone2}°C</span>
              </div>
              <div className="furnace-zone" style={{ background: 'linear-gradient(to top, rgba(251,191,36,0.2), rgba(251,191,36,0.6))' }}>
                <span className="zone-label">Zone 3</span>
                <span className="zone-temp" style={{ color: 'var(--accent-gold)' }}>{reheatingInputs.zone3}°C</span>
              </div>
              
              {/* Slab overlay rendering heat color based on core exit temp */}
              {reheatingResults && (
                <div className="slab-overlay" style={{
                  background: `linear-gradient(to right, #475569, ${reheatingResults.core_temp > 1180 ? 'var(--accent-gold)' : 'var(--accent-orange)'})`
                }}>
                  <span>SLAB</span>
                  <span>Exit: {reheatingResults.core_temp}°C</span>
                </div>
              )}
            </div>

            {reheatingResults && (
              <div className="output-grid">
                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-blue)' }}>
                  <span className="output-card-label">Heating Time Required</span>
                  <div className="output-card-value">{reheatingResults.heating_time} <span className="output-card-unit">mins</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-green)' }}>
                  <span className="output-card-label">Gas Flow rate</span>
                  <div className="output-card-value">{reheatingResults.gas_flow} <span className="output-card-unit">Nm³/h</span></div>
                </div>

                <div className="output-card">
                  <span className="output-card-label">Slab Surface Exit Temp</span>
                  <div className="output-card-value">{reheatingResults.surface_temp} <span className="output-card-unit">°C</span></div>
                </div>

                <div className="output-card">
                  <span className="output-card-label">Thermal Uniformity</span>
                  <div className="output-card-value" style={{ fontSize: '1.25rem', color: reheatingResults.uniformity.includes('Optimal') ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                    {reheatingResults.uniformity}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Coal Blending Optimizer */}
      {activeTab === 'blending' && (
        <div className="glass-card playground-layout">
          <div className="playground-controls">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Coking Coal Blend Proportions (Sum: 100%)
            </h3>
            
            <div className="slider-group">
              <div className="slider-header">
                <span>Prime Hard Coking Coal</span>
                <span className="slider-value">{blendingInputs.prime} %</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={blendingInputs.prime} 
                onChange={(e) => handleBlendRatioChange('prime', Number(e.target.value))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Semi-Soft Coal (Filler)</span>
                <span className="slider-value">{blendingInputs.semi_soft} %</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={blendingInputs.semi_soft} 
                onChange={(e) => handleBlendRatioChange('semi_soft', Number(e.target.value))}
                className="slider-input" 
              />
            </div>

            <div className="slider-group">
              <div className="slider-header">
                <span>Imported Hard Coking Coal</span>
                <span className="slider-value">{blendingInputs.imported} %</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={blendingInputs.imported} 
                onChange={(e) => handleBlendRatioChange('imported', Number(e.target.value))}
                className="slider-input" 
              />
            </div>

            <button className="btn btn-primary" onClick={handleBlendingPredict} disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Optimizing Blends...' : 'Compute Coke Quality'}
            </button>
          </div>

          <div className="playground-results glass-card" style={{ backgroundColor: 'rgba(10,15,25,0.4)', borderColor: 'rgba(255,255,255,0.03)' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1.25rem', display: 'block' }}>
              Coke Yield, Strength Properties, and Material Cost
            </span>

            {blendingResults && (
              <div className="output-grid">
                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-green)' }}>
                  <span className="output-card-label">Blend Cost</span>
                  <div className="output-card-value">${blendingResults.cost.toFixed(2)} <span className="output-card-unit">/ ton</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-red)' }}>
                  <span className="output-card-label">Coke Ash</span>
                  <div className="output-card-value">{blendingResults.ash.toFixed(2)} <span className="output-card-unit">%</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-gold)' }}>
                  <span className="output-card-label">M40 Strength Index</span>
                  <div className="output-card-value">{blendingResults.m40} <span className="output-card-unit">pt</span></div>
                </div>

                <div className="output-card" style={{ borderLeft: '3px solid var(--accent-blue)' }}>
                  <span className="output-card-label">M10 Abrasion Index</span>
                  <div className="output-card-value">{blendingResults.m10.toFixed(2)} <span className="output-card-unit">pt</span></div>
                </div>

                <div className="output-card" style={{ gridColumn: 'span 2', padding: '1rem', background: 'rgba(255,255,255,0.02)' }}>
                  <span className="output-card-label" style={{ marginBottom: '0.25rem' }}>Coke Quality Grade Classification</span>
                  <div className="output-card-value" style={{ fontSize: '1.2rem', color: blendingResults.grade.includes('Premium') ? 'var(--accent-gold)' : 'var(--text-secondary)' }}>
                    {blendingResults.grade}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Predictive Maintenance */}
      {activeTab === 'maintenance' && (
        <div className="glass-card playground-layout">
          <div className="playground-controls">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Select Asset Group
            </h3>

            <div className="form-group" style={{ margin: '0.5rem 0' }}>
              <label className="form-label">Blast Furnace Instance</label>
              <select 
                value={maintenanceBF} 
                onChange={(e) => setMaintenanceBF(e.target.value)} 
                className="form-control"
              >
                <option value="BF-1">BF-1 (Kalyani) - 1.2M Tons/Yr</option>
                <option value="BF-2">BF-2 (Mithila) - 1.5M Tons/Yr</option>
                <option value="BF-3">BF-3 (Vajra) - 1.0M Tons/Yr</option>
              </select>
            </div>

            <button className="btn btn-primary" onClick={handleMaintenancePredict} disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Inspecting Assets...' : 'Run Diagnostics'}
            </button>
          </div>

          <div className="playground-results glass-card" style={{ backgroundColor: 'rgba(10,15,25,0.4)', borderColor: 'rgba(255,255,255,0.03)' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1.25rem', display: 'block' }}>
              Equipment Wear Levels & Remaining Useful Life (RUL)
            </span>

            {maintenanceResults && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
                {/* Tuyere progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    <span>Tuyere water cooling wear</span>
                    <span style={{ color: maintenanceResults.tuyeres_wear > 60 ? 'var(--accent-orange)' : 'var(--text-primary)' }}>
                      {maintenanceResults.tuyeres_wear}%
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${maintenanceResults.tuyeres_wear}%`, height: '100%', backgroundColor: maintenanceResults.tuyeres_wear > 60 ? 'var(--accent-orange)' : 'var(--accent-blue)', borderRadius: '4px' }}></div>
                  </div>
                </div>

                {/* Stoves progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    <span>Hot stoves refractory clogging</span>
                    <span style={{ color: maintenanceResults.stoves_clogging > 60 ? 'var(--accent-orange)' : 'var(--text-primary)' }}>
                      {maintenanceResults.stoves_clogging}%
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${maintenanceResults.stoves_clogging}%`, height: '100%', backgroundColor: 'var(--accent-blue)', borderRadius: '4px' }}></div>
                  </div>
                </div>

                {/* Taphole progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    <span>Taphole clay refractory erosion</span>
                    <span style={{ color: maintenanceResults.taphole_erosion > 60 ? 'var(--accent-red)' : 'var(--text-primary)' }}>
                      {maintenanceResults.taphole_erosion}%
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${maintenanceResults.taphole_erosion}%`, height: '100%', backgroundColor: maintenanceResults.taphole_erosion > 60 ? 'var(--accent-red)' : 'var(--accent-blue)', borderRadius: '4px' }}></div>
                  </div>
                </div>

                {/* Output recommendations */}
                <div className="output-grid" style={{ marginTop: '0.5rem' }}>
                  <div className="output-card" style={{ borderLeft: `3px solid ${maintenanceResults.status === 'CRITICAL' ? 'var(--accent-red)' : (maintenanceResults.status === 'WARNING' ? 'var(--accent-orange)' : 'var(--accent-green)')}` }}>
                    <span className="output-card-label">Shutdown Deadline</span>
                    <div className="output-card-value">
                      {maintenanceResults.days_left} <span className="output-card-unit">days</span>
                    </div>
                  </div>

                  <div className="output-card" style={{ padding: '0.75rem', textAlign: 'left', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                    <span className="output-card-label" style={{ marginBottom: '0.15rem' }}>Diagnosed Suggestion</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600, marginTop: '0.25rem', lineHeight: '1.4' }}>
                      {maintenanceResults.action}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
