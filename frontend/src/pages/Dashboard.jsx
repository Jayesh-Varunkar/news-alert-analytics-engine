import React, { useState, useEffect } from 'react';
import NewsList from '../components/NewsList';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import AlertConfigForm from '../components/AlertConfigForm';

const Dashboard = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    return (
        <div className="dashboard-page">
            <header className="dashboard-header">
                <div className="brand">
                    <h1>News & Alert Analytics Engine</h1>
                    <p className="subtitle">Real-time keyword monitoring, database aggregations, and threshold-based tracking dashboard.</p>
                </div>
                <div className="header-right">
                    <button
                        className="theme-toggle-btn"
                        onClick={toggleTheme}
                        aria-label="Toggle Theme"
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                        ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                        )}
                    </button>
                    <div className="system-status">
                        <span className="status-ping"></span>
                        <span className="status-text">Engine Pipeline Live</span>
                    </div>
                </div>
            </header>

            {/* Analytics dashboard positioned at the top */}
            <section className="dashboard-top-section">
                <AnalyticsDashboard />
            </section>


            {/* Control bar to toggle collapsible sidebar alerts list */}
            <div className="sidebar-toggle-bar">
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    {sidebarOpen ? 'Hide Threshold Rule Editor' : 'Show Threshold Rule Editor'}
                </button>
            </div>

            {/* Responsive layout container below the analytics */}
            <div className="dashboard-content-split" style={{
                display: 'grid',
                gridTemplateColumns: sidebarOpen ? '380px 1fr' : '1fr',
                gap: '2rem'
            }}>
                {sidebarOpen && (
                    <aside className="dashboard-sidebar-panel">
                        <AlertConfigForm />
                    </aside>
                )}
                <main className="dashboard-main-feed">
                    <NewsList />
                </main>
            </div>
        </div>
    );
};

export default Dashboard;

