'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Performance Dashboard', path: '/' },
    { name: 'Log Daily Report', path: '/add-report' },
    { name: 'Predictive Models', path: '/predictive-models' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(0 2px 8px rgba(249, 115, 22, 0.3))' }}>
          {/* Custom furnace flame symbol */}
          <path d="M12 2C12 2 6 8.5 6 13C6 16.3 8.7 19 12 19C15.3 19 18 16.3 18 13C18 8.5 12 2 12 2Z" fill="url(#flameGrad)" />
          <path d="M12 7C12 7 8.5 11.5 8.5 14C8.5 15.9 10.1 17.5 12 17.5C13.9 17.5 15.5 15.9 15.5 14C15.5 11.5 12 7 12 7Z" fill="url(#innerFlame)" />
          <defs>
            <linearGradient id="flameGrad" x1="6" y1="19" x2="18" y2="2">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <linearGradient id="innerFlame" x1="8.5" y1="17.5" x2="15.5" y2="7">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#fff" />
            </linearGradient>
          </defs>
        </svg>
        <span className="sidebar-logo">SteelVue</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <p>SteelVue Platform v1.0.0</p>
        <p style={{ marginTop: '4px', fontSize: '0.7rem', color: '#475569' }}>Open Source Project</p>
      </div>
    </aside>
  );
}
