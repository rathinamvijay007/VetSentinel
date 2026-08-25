import React, { useState, useEffect } from 'react';

export default function Header({
    currentDistrict,
    onDistrictChange,
    searchQuery,
    onSearchChange,
    unreadAlertsCount = 4,
    onOpenAdvisoryModal,
    onOpenExportModal,
    toggleMobileSidebar
}) {
    const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
    const [showDrawer, setShowDrawer] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <header className="main-header">
            <div className="header-left">
                <button
                    className="mobile-sidebar-toggle"
                    id="mobileSidebarToggle"
                    onClick={toggleMobileSidebar}
                    aria-label="Toggle mobile menu"
                >
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none">
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                    </svg>
                </button>

                <div className="header-title-container">
                    <div className="header-title-row">
                        <h1 className="header-title">National Animal Disease Surveillance Network</h1>
                        <span className="gov-emblem-badge">🇮🇳 DAH / GOVT. OF MAHARASHTRA</span>
                    </div>
                    <div className="header-meta-row">
                        <span className="header-meta-item">
                            District: <strong id="headerCurrentDistrict">{currentDistrict || 'Pune'}</strong>
                        </span>
                        <span className="separator">|</span>
                        <span className="header-meta-item">
                            State: <strong>Maharashtra</strong>
                        </span>
                        <span className="separator">|</span>
                        <span className="header-meta-item">
                            Last Updated: <strong id="headerLiveTimestamp">25 Aug 2026, {currentTime}</strong>
                        </span>
                    </div>
                </div>
            </div>

            <div className="header-right">
                {/* Global Search Input */}
                <div className="header-search-wrapper">
                    <svg className="header-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                        type="text"
                        className="header-search-input"
                        placeholder="Search disease, district, ID..."
                        aria-label="Search outbreaks and districts"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                </div>

                {/* Focus District Switcher */}
                <select
                    className="filter-select"
                    style={{ height: '36px' }}
                    value={currentDistrict}
                    onChange={(e) => onDistrictChange(e.target.value)}
                    aria-label="Select Focus District"
                >
                    <option value="ALL">All Maharashtra Districts</option>
                    <option value="Pune">Pune (HQ & Polyclinic)</option>
                    <option value="Ahmednagar">Ahmednagar (Sangamner)</option>
                    <option value="Satara">Satara (Karad Valley)</option>
                    <option value="Kolhapur">Kolhapur (Shirol Milk Belt)</option>
                    <option value="Solapur">Solapur (Pandharpur Zone)</option>
                    <option value="Nashik">Nashik (Dindori Dairy Belt)</option>
                    <option value="Chhatrapati Sambhajinagar">Chh. Sambhajinagar (Marathwada)</option>
                    <option value="Amravati">Amravati (Cotton Belt)</option>
                    <option value="Nagpur">Nagpur (Vidarbha Node)</option>
                </select>

                {/* Notifications Dropdown Trigger */}
                <div style={{ position: 'relative' }}>
                    <button
                        className="header-action-btn"
                        onClick={() => setShowDrawer(!showDrawer)}
                        aria-label="Government Alerts Notifications"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                        </svg>
                        {unreadAlertsCount > 0 && (
                            <span className="notification-badge">{unreadAlertsCount}</span>
                        )}
                    </button>

                    {/* Notification Drawer */}
                    {showDrawer && (
                        <div className="notification-drawer active">
                            <div className="drawer-header" style={{ padding: '12px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ fontSize: '13px', fontWeight: 700 }}>Surveillance Alerts ({unreadAlertsCount} New)</h4>
                                <button className="btn btn-secondary btn-sm" style={{ height: '24px', fontSize: '10.5px', padding: '0 6px' }} onClick={() => setShowDrawer(false)}>Close</button>
                            </div>
                            <div className="drawer-body" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                <div style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', background: '#fef2f2' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#dc2626' }}>CRITICAL ALERT • 12m ago</div>
                                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>New LSD cluster detected in Pune (Baramati block)</div>
                                    <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>8 acute cases in dairy crossbreds. 5km ring vaccination dispatched.</div>
                                </div>
                                <div style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', background: '#fff7ed' }}>
                                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#ea580c' }}>QUARANTINE ORDER • 45m ago</div>
                                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>FMD cases reported in Sangamner, Ahmednagar</div>
                                    <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>Inter-district transit sanitization reinforced.</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Officer Profile Chip */}
                <div className="officer-profile-chip" title="State Animal Disease Surveillance Commissioner">
                    <div className="officer-avatar">SR</div>
                    <div className="officer-meta">
                        <span className="officer-name">Dr. S. Ramanathan, IAS</span>
                        <span className="officer-role">Surveillance Commissioner</span>
                    </div>
                </div>

                {/* Online Status Badge */}
                <div className="live-gateway-badge" title="National Animal Disease Referral System Live Connected">
                    <span className="gateway-dot"></span>
                    <span>Gateway Online</span>
                </div>
            </div>
        </header>
    );
}
