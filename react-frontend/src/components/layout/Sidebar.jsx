import React from 'react';

export default function Sidebar({ currentView, onSelectView, isMobileOpen, unreadAlertsCount = 4 }) {
    const navItems = [
        {
            id: 'dashboard',
            label: 'Command Center',
            badge: 'Live',
            badgeClass: 'badge-green',
            icon: (
                <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            )
        },
        {
            id: 'disease-map',
            label: 'Disease Map',
            badge: '9 Sites',
            icon: (
                <svg viewBox="0 0 24 24"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>
            )
        },
        {
            id: 'outbreaks',
            label: 'Outbreaks',
            badge: '8 Active',
            icon: (
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            )
        },
        {
            id: 'containment',
            label: 'Containment',
            badge: '5 Zones',
            icon: (
                <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            )
        },
        {
            id: 'vaccination',
            label: 'Vaccination',
            badge: '81.7%',
            badgeClass: 'badge-green',
            icon: (
                <svg viewBox="0 0 24 24"><path d="m18 2 4 4-2 2-4-4 2-2Z"></path><path d="m14 6-9.5 9.5a2.12 2.12 0 1 0 3 3L17 9"></path><path d="m2 22 5-5"></path></svg>
            )
        },
        {
            id: 'resources',
            label: 'Resources',
            icon: (
                <svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
            )
        },
        {
            id: 'reports',
            label: 'Reports',
            icon: (
                <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
            )
        },
        {
            id: 'alerts',
            label: 'Alerts & Orders',
            badge: unreadAlertsCount,
            icon: (
                <svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            )
        },
        {
            id: 'data-sync',
            label: 'Data Sync',
            badge: 'Online',
            badgeClass: 'badge-green',
            icon: (
                <svg viewBox="0 0 24 24"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
            )
        }
    ];

    return (
        <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`} id="sidebarElement">
            {/* National Government Tricolor Top Accent */}
            <div className="gov-top-accent"></div>

            {/* Brand & Official Emblem */}
            <div className="sidebar-brand">
                <div className="brand-icon-wrapper" aria-hidden="true">🐄</div>
                <div className="brand-info">
                    <div className="brand-title">VetSentinel</div>
                    <div className="brand-subtitle">Govt. of India Surveillance</div>
                </div>
            </div>

            <div className="sidebar-tag">
                <span>NADSN NODE 07</span>
                <span className="badge-state" style={{ color: '#38bdf8', fontWeight: 700 }}>MAHARASHTRA</span>
            </div>

            {/* Navigation Links (9 Required Items) */}
            <nav className="sidebar-nav" aria-label="Main Navigation">
                <div className="nav-section-title">Surveillance & Response</div>

                {navItems.map((item) => (
                    <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            onSelectView(item.id);
                        }}
                    >
                        <div className="nav-item-content">
                            {item.icon}
                            <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && (
                            <span className={`nav-badge ${item.badgeClass || ''}`}>{item.badge}</span>
                        )}
                    </a>
                ))}
            </nav>

            {/* Bottom System Status */}
            <div className="sidebar-footer">
                <div className="system-status-box">
                    <div className="status-pulse-dot" aria-hidden="true"></div>
                    <div className="status-info">
                        <div className="status-title">All systems operational</div>
                        <div className="status-meta">NIC Node 07 (MH) • 22ms</div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
