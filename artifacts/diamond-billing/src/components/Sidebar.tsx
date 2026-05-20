import React from 'react';
import { Page } from '../types';
import logoUrl from '/logo.png';

interface Props {
  current: Page;
  onNavigate: (p: Page) => void;
}

const NAV: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'new-bill', label: 'New Bill', icon: '✚' },
  { id: 'bills', label: 'Bills History', icon: '☰' },
];

export default function Sidebar({ current, onNavigate }: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src={logoUrl} alt="Diamond Traders" className="sidebar-logo-img" />
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-name">DIAMOND TRADERS</span>
          <span className="sidebar-brand-sub">Quality is our Priority</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV.map((item) => (
          <button
            key={item.id}
            className={`sidebar-nav-item${current === item.id ? ' active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Suite # 34, 9th Floor, Central Plaza</p>
        <p>Marston Road, Karachi</p>
      </div>
    </aside>
  );
}
