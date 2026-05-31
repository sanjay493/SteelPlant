'use client';

import { useState, useEffect, useCallback } from 'react';

// Interfaces matching backend schemas
interface Report {
  id: number;
  date: string;
  furnace_id: string;
  hot_metal_prod: number;
  slag_rate: number;
  coke_rate: number;
  cdi_rate: number;
  nut_coke_rate: number;
  o2_enrichment: number;
  hbt: number;
  s_in_hm: number;
  si_in_hm: number;
  iron_ore_lump: number;
  sinter: number;
  pellet: number;
  fe_in_burden: number;
  m10: number;
  m40: number;
  coke_ash: number;
}

interface Summary {
  count: number;
  total_hot_metal: number;
  avg_hot_metal: number;
  avg_slag_rate: number;
  avg_coke_rate: number;
  avg_cdi_rate: number;
  avg_nut_coke_rate: number;
  avg_fuel_rate: number;
  avg_o2_enrichment: number;
  avg_hbt: number;
  avg_s_in_hm: number;
  avg_si_in_hm: number;
  avg_coke_ash: number;
  avg_fe_in_burden: number;
}

const BACKEND_URL = 'http://127.0.0.1:8000';

// Generate frontend fallback data in case backend is offline
const generateFallbackData = (furnaceFilter: string, days: number): { reports: Report[], summary: Summary } => {
  const reports: Report[] = [];
  const furnaces = furnaceFilter ? [furnaceFilter] : ['BF-1', 'BF-2', 'BF-3'];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const reportDate = new Date();
    reportDate.setDate(today.getDate() - i);
    const dateStr = reportDate.toISOString().split('T')[0];
    
    furnaces.forEach((furnace) => {
      const furnaceOffset = furnace === 'BF-1' ? 0 : (furnace === 'BF-2' ? 250 : -200);
      // Deterministic pseudo-random generation based on index to keep chart rendering stable
      const seed = i + (furnace === 'BF-1' ? 10 : (furnace === 'BF-2' ? 20 : 30));
      const rand = (s: number) => {
        const x = Math.sin(s) * 10000;
        return x - Math.floor(x);
      };

      const hot_metal_prod = Math.round(5800 + rand(seed) * 1500 + furnaceOffset);
      const slag_rate = Math.round(285 + rand(seed + 1) * 35);
      const coke_rate = Math.round(370 + rand(seed + 2) * 50 - furnaceOffset * 0.005);
      const cdi_rate = Math.round(125 + rand(seed + 3) * 45);
      const nut_coke_rate = Math.round(15 + rand(seed + 4) * 20);
      
      reports.push({
        id: seed,
        date: dateStr,
        furnace_id: furnace,
        hot_metal_prod,
        slag_rate,
        coke_rate,
        cdi_rate,
        nut_coke_rate,
        o2_enrichment: Math.round((2.0 + rand(seed + 5) * 2.2) * 100) / 100,
        hbt: Math.round(1060 + rand(seed + 6) * 110),
        s_in_hm: Math.round((0.02 + rand(seed + 7) * 0.022) * 1000) / 1000,
        si_in_hm: Math.round((0.48 + rand(seed + 8) * 0.35) * 100) / 100,
        sinter: Math.round(hot_metal_prod * (1.05 + rand(seed + 9) * 0.12)),
        pellet: Math.round(hot_metal_prod * (0.32 + rand(seed + 10) * 0.1)),
        iron_ore_lump: Math.round(hot_metal_prod * (0.16 + rand(seed + 11) * 0.08)),
        fe_in_burden: Math.round((58.5 + rand(seed + 12) * 3.1) * 100) / 100,
        m10: Math.round((6.1 + rand(seed + 13) * 1.5) * 100) / 100,
        m40: Math.round(82.5 + rand(seed + 14) * 3.8),
        coke_ash: Math.round((10.6 + rand(seed + 15) * 2.1) * 100) / 100
      });
    });
  }

  // Sort by date ascending
  reports.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Aggregate summary
  const count = reports.length;
  let total_hot_metal = 0;
  let total_slag = 0;
  let total_coke = 0;
  let total_cdi = 0;
  let total_nut = 0;
  let total_o2 = 0;
  let total_hbt = 0;
  let total_s = 0;
  let total_si = 0;
  let total_ash = 0;
  let total_fe = 0;

  reports.forEach((r) => {
    total_hot_metal += r.hot_metal_prod;
    total_slag += r.slag_rate;
    total_coke += r.coke_rate;
    total_cdi += r.cdi_rate;
    total_nut += r.nut_coke_rate;
    total_o2 += r.o2_enrichment;
    total_hbt += r.hbt;
    total_s += r.s_in_hm;
    total_si += r.si_in_hm;
    total_ash += r.coke_ash;
    total_fe += r.fe_in_burden;
  });

  const avg_coke_rate = total_coke / count;
  const avg_cdi_rate = total_cdi / count;
  const avg_nut_coke_rate = total_nut / count;

  return {
    reports,
    summary: {
      count,
      total_hot_metal,
      avg_hot_metal: total_hot_metal / count,
      avg_slag_rate: total_slag / count,
      avg_coke_rate,
      avg_cdi_rate,
      avg_nut_coke_rate,
      avg_fuel_rate: avg_coke_rate + avg_cdi_rate + avg_nut_coke_rate,
      avg_o2_enrichment: total_o2 / count,
      avg_hbt: total_hbt / count,
      avg_s_in_hm: total_s / count,
      avg_si_in_hm: total_si / count,
      avg_coke_ash: total_ash / count,
      avg_fe_in_burden: total_fe / count
    }
  };
};

export default function Dashboard() {
  const [selectedFurnace, setSelectedFurnace] = useState<string>('');
  const [dateRange, setDateRange] = useState<number>(7);
  const [activeFurnaces, setActiveFurnaces] = useState<string[]>(['BF-1', 'BF-2', 'BF-3']);
  const [reports, setReports] = useState<Report[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    const todayStr = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - dateRange);
    const startStr = startDate.toISOString().split('T')[0];

    let furnaceQuery = selectedFurnace ? `&furnace_id=${selectedFurnace}` : '';
    let urlReports = `${BACKEND_URL}/api/reports?start_date=${startStr}&end_date=${todayStr}${furnaceQuery}`;
    let urlSummary = `${BACKEND_URL}/api/reports/summary?start_date=${startStr}&end_date=${todayStr}${furnaceQuery}`;
    let urlFurnaces = `${BACKEND_URL}/api/furnaces`;

    try {
      // Fetch active furnaces
      const fRes = await fetch(urlFurnaces);
      if (fRes.ok) {
        const fData = await fRes.json();
        if (fData && fData.length > 0) setActiveFurnaces(fData);
      }

      // Fetch reports and summaries
      const [repRes, sumRes] = await Promise.all([
        fetch(urlReports),
        fetch(urlSummary)
      ]);

      if (repRes.ok && sumRes.ok) {
        const repData = await repRes.json();
        const sumData = await sumRes.json();
        
        // Sorting reports by date
        repData.sort((a: Report, b: Report) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setReports(repData);
        setSummary(sumData);
        setIsLive(true);
      } else {
        throw new Error('Failed to fetch telemetry from server');
      }
    } catch (e) {
      // Fallback to offline mock generation
      const offline = generateFallbackData(selectedFurnace, dateRange);
      setReports(offline.reports);
      setSummary(offline.summary);
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, [selectedFurnace, dateRange]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Aggregate metrics per date for the charts (in case multiple BFs are listed)
  const getAggregatedDateData = () => {
    const datesMap: Record<string, {
      hot_metal: number;
      coke: number;
      cdi: number;
      nut: number;
      s_hm: number;
      si_hm: number;
      sinter: number;
      pellet: number;
      ore: number;
      m10: number;
      m40: number;
      count: number;
    }> = {};

    reports.forEach((r) => {
      if (!datesMap[r.date]) {
        datesMap[r.date] = {
          hot_metal: 0, coke: 0, cdi: 0, nut: 0, s_hm: 0, si_hm: 0,
          sinter: 0, pellet: 0, ore: 0, m10: 0, m40: 0, count: 0
        };
      }
      const entry = datesMap[r.date];
      entry.hot_metal += r.hot_metal_prod;
      entry.coke += r.coke_rate;
      entry.cdi += r.cdi_rate;
      entry.nut += r.nut_coke_rate;
      entry.s_hm += r.s_in_hm;
      entry.si_hm += r.si_in_hm;
      entry.sinter += r.sinter;
      entry.pellet += r.pellet;
      entry.ore += r.iron_ore_lump;
      entry.m10 += r.m10;
      entry.m40 += r.m40;
      entry.count += 1;
    });

    return Object.entries(datesMap).map(([date, val]) => ({
      date: date.substring(5), // MM-DD format for labels
      hot_metal: Math.round(val.hot_metal),
      fuel_rate: Math.round((val.coke + val.cdi + val.nut) / val.count),
      coke: Math.round(val.coke / val.count),
      cdi: Math.round(val.cdi / val.count),
      nut: Math.round(val.nut / val.count),
      s_hm: Math.round((val.s_hm / val.count) * 1000) / 1000,
      si_hm: Math.round((val.si_hm / val.count) * 100) / 100,
      sinter: Math.round(val.sinter),
      pellet: Math.round(val.pellet),
      ore: Math.round(val.ore),
      m10: Math.round((val.m10 / val.count) * 100) / 100,
      m40: Math.round(val.m40 / val.count)
    })).sort((a, b) => a.date.localeCompare(b.date));
  };

  const chartData = getAggregatedDateData();

  // Custom SVG rendering helper functions
  const renderLineChart = (
    data: any[],
    yKey: string,
    strokeColor: string,
    gradientId: string,
    title: string,
    unit: string
  ) => {
    if (data.length === 0) return null;
    const width = 500;
    const height = 200;
    const padding = 35;

    const values = data.map(d => d[yKey]);
    const maxVal = Math.max(...values) * 1.05;
    const minVal = Math.min(...values) * 0.95;
    const range = maxVal - minVal || 1;

    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((d[yKey] - minVal) / range) * (height - 2 * padding);
      return { x, y, val: d[yKey], label: d.date };
    });

    const pathD = points.reduce((acc, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
    }, '');

    const areaD = points.length > 0 
      ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z` 
      : '';

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.4"/>
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0"/>
          </linearGradient>
        </defs>
        
        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, idx) => {
          const y = padding + r * (height - 2 * padding);
          const gridVal = maxVal - r * range;
          return (
            <g key={idx}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} className="chart-grid-line" />
              <text x={padding - 5} y={y + 4} textAnchor="end" className="chart-axis-text">
                {Math.round(gridVal * 100) / 100}
              </text>
            </g>
          );
        })}

        {/* X axis labels */}
        {points.map((p, idx) => {
          if (data.length > 10 && idx % 2 !== 0) return null; // reduce label congestion
          return (
            <text key={idx} x={p.x} y={height - 10} textAnchor="middle" className="chart-axis-text">
              {p.label}
            </text>
          );
        })}

        {/* Fill Area */}
        <path d={areaD} fill={`url(#${gradientId})`} className="chart-area" />
        
        {/* Main Path */}
        <path d={pathD} fill="none" stroke={strokeColor} className="chart-line" />

        {/* Dots */}
        {points.map((p, idx) => (
          <g key={idx} className="chart-marker">
            <circle cx={p.x} cy={p.y} r="4" fill="#0f172a" stroke={strokeColor} strokeWidth="2" />
            <title>{`${p.label}: ${p.val} ${unit}`}</title>
          </g>
        ))}
      </svg>
    );
  };

  const renderStackedBarChart = (data: any[]) => {
    if (data.length === 0) return null;
    const width = 500;
    const height = 200;
    const padding = 35;

    // Stacked parameters: Coke, CDI, Nut Coke
    const maxVal = Math.max(...data.map(d => d.coke + d.cdi + d.nut)) * 1.05;
    const range = maxVal || 1;

    const barWidth = Math.max(8, ((width - 2 * padding) / data.length) * 0.6);

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        <defs>
          <linearGradient id="cokeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316"/>
            <stop offset="100%" stopColor="#c2410c"/>
          </linearGradient>
          <linearGradient id="cdiGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9"/>
            <stop offset="100%" stopColor="#0369a1"/>
          </linearGradient>
          <linearGradient id="nutGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24"/>
            <stop offset="100%" stopColor="#b45309"/>
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, idx) => {
          const y = padding + r * (height - 2 * padding);
          const gridVal = maxVal - r * maxVal;
          return (
            <g key={idx}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} className="chart-grid-line" />
              <text x={padding - 5} y={y + 4} textAnchor="end" className="chart-axis-text">
                {Math.round(gridVal)}
              </text>
            </g>
          );
        })}

        {/* Render stacked bars */}
        {data.map((d, i) => {
          const x = padding + (i / (data.length - 1 || 1)) * (width - 2 * padding) - barWidth / 2;
          
          // Calculate heights
          const hCoke = (d.coke / range) * (height - 2 * padding);
          const hCdi = (d.cdi / range) * (height - 2 * padding);
          const hNut = (d.nut / range) * (height - 2 * padding);

          const yCoke = height - padding - hCoke;
          const yCdi = yCoke - hCdi;
          const yNut = yCdi - hNut;

          return (
            <g key={i}>
              <rect x={x} y={yNut} width={barWidth} height={hNut} fill="url(#nutGrad)" rx="2" className="chart-bar" />
              <rect x={x} y={yCdi} width={barWidth} height={hCdi} fill="url(#cdiGrad)" rx="1" className="chart-bar" />
              <rect x={x} y={yCoke} width={barWidth} height={hCoke} fill="url(#cokeGrad)" rx="2" className="chart-bar" />
              <title>{`${d.date}\nFuel Rate: ${d.coke+d.cdi+d.nut} kg/tHM\n- Coke: ${d.coke}\n- CDI: ${d.cdi}\n- Nut Coke: ${d.nut}`}</title>
              
              {/* Date label */}
              {(data.length <= 10 || i % 2 === 0) && (
                <text x={x + barWidth / 2} y={height - 10} textAnchor="middle" className="chart-axis-text">
                  {d.date}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  const renderMultiLineChart = (data: any[], yKey1: string, yKey2: string, color1: string, color2: string, label1: string, label2: string) => {
    if (data.length === 0) return null;
    const width = 500;
    const height = 200;
    const padding = 35;

    const values1 = data.map(d => d[yKey1]);
    const values2 = data.map(d => d[yKey2]);
    const maxVal = Math.max(...values1, ...values2) * 1.05;
    const minVal = Math.min(...values1, ...values2) * 0.95;
    const range = maxVal - minVal || 1;

    const points1 = data.map((d, i) => ({
      x: padding + (i / (data.length - 1 || 1)) * (width - 2 * padding),
      y: height - padding - ((d[yKey1] - minVal) / range) * (height - 2 * padding),
      val: d[yKey1],
      label: d.date
    }));

    const points2 = data.map((d, i) => ({
      x: padding + (i / (data.length - 1 || 1)) * (width - 2 * padding),
      y: height - padding - ((d[yKey2] - minVal) / range) * (height - 2 * padding),
      val: d[yKey2],
      label: d.date
    }));

    const pathD1 = points1.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
    const pathD2 = points2.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, idx) => {
          const y = padding + r * (height - 2 * padding);
          const gridVal = maxVal - r * range;
          return (
            <g key={idx}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} className="chart-grid-line" />
              <text x={padding - 5} y={y + 4} textAnchor="end" className="chart-axis-text">
                {Math.round(gridVal * 100) / 100}
              </text>
            </g>
          );
        })}

        {/* X axis labels */}
        {points1.map((p, idx) => {
          if (data.length > 10 && idx % 2 !== 0) return null;
          return (
            <text key={idx} x={p.x} y={height - 10} textAnchor="middle" className="chart-axis-text">
              {p.label}
            </text>
          );
        })}

        {/* Lines */}
        <path d={pathD1} fill="none" stroke={color1} className="chart-line" />
        <path d={pathD2} fill="none" stroke={color2} className="chart-line" />

        {/* Points */}
        {points1.map((p, idx) => (
          <circle key={`p1-${idx}`} cx={p.x} cy={p.y} r="3.5" fill="#0f172a" stroke={color1} strokeWidth="1.5">
            <title>{`${p.label} - ${label1}: ${p.val}`}</title>
          </circle>
        ))}
        {points2.map((p, idx) => (
          <circle key={`p2-${idx}`} cx={p.x} cy={p.y} r="3.5" fill="#0f172a" stroke={color2} strokeWidth="1.5">
            <title>{`${p.label} - ${label2}: ${p.val}`}</title>
          </circle>
        ))}
      </svg>
    );
  };

  return (
    <div className="main-content">
      {/* Top Banner Header */}
      <header className="page-header">
        <div className="page-title">
          <h1>Blast Furnace Performance</h1>
          <p>Real-time analytics and metallurgical performance tracking for active furnaces.</p>
        </div>
        
        {/* Filters */}
        <div className="filters-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {isLive ? (
              <span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-green)', padding: '0.4rem 0.8rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--accent-green)', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px var(--accent-green)' }}></span>
                Live API
              </span>
            ) : (
              <span className="badge" style={{ backgroundColor: 'rgba(251, 191, 36, 0.12)', color: 'var(--accent-gold)', padding: '0.4rem 0.8rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
                <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--accent-gold)', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px var(--accent-gold)', animation: 'pulse 1.5s infinite' }}></span>
                Demo Mode
              </span>
            )}
          </div>
          
          <select 
            value={selectedFurnace} 
            onChange={(e) => setSelectedFurnace(e.target.value)}
            className="form-select"
          >
            <option value="">All Furnaces</option>
            {activeFurnaces.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(Number(e.target.value))}
            className="form-select"
          >
            <option value={7}>Last 7 Days</option>
            <option value={15}>Last 15 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>
        </div>
      </header>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <div style={{ width: '40px', height: '40px', border: '4px solid rgba(249, 115, 22, 0.1)', borderTopColor: 'var(--accent-orange)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span style={{ marginLeft: '1rem', color: 'var(--text-secondary)' }}>Analyzing furnace records...</span>
          <style jsx>{`
            @keyframes spin { to { transform: rotate(360deg); } }
          `}</style>
        </div>
      ) : (
        <>
          {/* Summary Cards Grid */}
          {summary && (
            <div className="metrics-grid">
              <div className="glass-card metric-card" style={{ '--card-accent': 'var(--accent-orange)' } as any}>
                <span className="metric-title">HM Production</span>
                <div className="metric-value">
                  {Math.round(summary.avg_hot_metal).toLocaleString()}
                  <span className="metric-unit">t/d</span>
                </div>
                <span className="metric-trend trend-up">
                  Active Furnaces: {selectedFurnace ? 1 : activeFurnaces.length}
                </span>
              </div>

              <div className="glass-card metric-card" style={{ '--card-accent': 'var(--accent-gold)' } as any}>
                <span className="metric-title">Avg Fuel Rate</span>
                <div className="metric-value">
                  {Math.round(summary.avg_fuel_rate)}
                  <span className="metric-unit">kg/tHM</span>
                </div>
                <span className="metric-trend" style={{ color: 'var(--text-secondary)' }}>
                  Coke: {Math.round(summary.avg_coke_rate)} | CDI: {Math.round(summary.avg_cdi_rate)}
                </span>
              </div>

              <div className="glass-card metric-card" style={{ '--card-accent': 'var(--accent-blue)' } as any}>
                <span className="metric-title">Avg Slag Rate</span>
                <div className="metric-value">
                  {Math.round(summary.avg_slag_rate)}
                  <span className="metric-unit">kg/tHM</span>
                </div>
                <span className="metric-trend trend-down">
                  Avg Temp: {Math.round(summary.avg_hbt)}°C
                </span>
              </div>

              <div className="glass-card metric-card" style={{ '--card-accent': 'var(--accent-green)' } as any}>
                <span className="metric-title">HM Quality (S / Si)</span>
                <div className="metric-value" style={{ fontSize: '1.4rem' }}>
                  {summary.avg_s_in_hm.toFixed(3)}% / {summary.avg_si_in_hm.toFixed(2)}%
                </div>
                <span className="metric-trend trend-up">
                  Fe Burden: {summary.avg_fe_in_burden.toFixed(1)}%
                </span>
              </div>
            </div>
          )}

          {/* Charts Display Sections */}
          <div className="dashboard-sections">
            {/* Chart 1: Hot Metal Production */}
            <div className="glass-card">
              <div className="chart-header">
                <div className="chart-title">
                  <h3>Hot Metal Production Trend</h3>
                  <p>Daily furnace yield over time.</p>
                </div>
              </div>
              {renderLineChart(chartData, 'hot_metal', 'var(--accent-orange)', 'prodGrad', 'Production', 'tons')}
              <div className="chart-legend">
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-orange)' }}></span>
                  <span>Hot Metal Production (tons)</span>
                </div>
              </div>
            </div>

            {/* Chart 2: Fuel Blend Distribution */}
            <div className="glass-card">
              <div className="chart-header">
                <div className="chart-title">
                  <h3>Fuel Injection Distribution</h3>
                  <p>Coke vs. Coal Dust Injection (CDI) vs. Nut Coke rate ratios.</p>
                </div>
              </div>
              {renderStackedBarChart(chartData)}
              <div className="chart-legend">
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-orange)' }}></span>
                  <span>Coke Rate (kg/t)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-blue)' }}></span>
                  <span>CDI Rate (kg/t)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-gold)' }}></span>
                  <span>Nut Coke Rate (kg/t)</span>
                </div>
              </div>
            </div>

            {/* Chart 3: Quality Parameters S vs Si */}
            <div className="glass-card">
              <div className="chart-header">
                <div className="chart-title">
                  <h3>Sulfur vs. Silicon Chemical Trends</h3>
                  <p>Daily averages of S % (left/cyan) and Si % (right/purple) in Hot Metal.</p>
                </div>
              </div>
              {renderMultiLineChart(chartData, 's_hm', 'si_hm', 'var(--accent-blue)', 'var(--accent-purple)', 'S %', 'Si %')}
              <div className="chart-legend">
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-blue)' }}></span>
                  <span>Sulfur in HM (%)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-purple)' }}></span>
                  <span>Silicon in HM (%)</span>
                </div>
              </div>
            </div>

            {/* Chart 4: Coke Mechanical Properties */}
            <div className="glass-card">
              <div className="chart-header">
                <div className="chart-title">
                  <h3>Coke Strength Qualities</h3>
                  <p>M40 (fragmentation resistance) vs. M10 (abradability) indices.</p>
                </div>
              </div>
              {renderMultiLineChart(chartData, 'm40', 'm10', 'var(--accent-gold)', 'var(--accent-red)', 'M40', 'M10')}
              <div className="chart-legend">
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-gold)' }}></span>
                  <span>M40 index (Higher is better)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: 'var(--accent-red)' }}></span>
                  <span>M10 index (Lower is better)</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
