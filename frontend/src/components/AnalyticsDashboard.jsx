import React, { useState, useEffect } from 'react';
import { fetchAnalyticsSummary } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const GRADIENTS = {
    Technology: 'url(#techGradient)',
    Finance: 'url(#financeGradient)',
    Health: 'url(#healthGradient)',
    Sports: 'url(#sportsGradient)'
};

const AnalyticsDashboard = () => {
    const [data, setData] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadAnalytics = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetchAnalyticsSummary();
            if (response && response.status === 'success') {
                setData(response.data || []);
                setTotalCount(response.totalCount || 0);
            }
        } catch (err) {
            setError(err.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAnalytics();

        // Auto-refresh analytics summary count ratios every 10 seconds
        const interval = setInterval(loadAnalytics, 10000);
        return () => clearInterval(interval);
    }, []);

    const chartData = data.map(item => ({
        name: item.category,
        count: item.count,
        percentage: item.percentageShare,
        fill: GRADIENTS[item.category] || 'rgba(99, 102, 241, 0.8)'
    }));

    return (
        <div className="card analytics-card">
            <div className="card-header">
                <h2>Ingest Analytics</h2>
                <button className="btn btn-secondary btn-sm" onClick={loadAnalytics}>
                    Refresh
                </button>
            </div>

            {error && (
                <div className="alert alert-error">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {loading && data.length === 0 ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Analyzing ratios...</p>
                </div>
            ) : data.length === 0 ? (
                <div className="empty-state">No analytics data found.</div>
            ) : (
                <div className="analytics-content">
                    <div className="total-metric">
                        <span className="metric-value">{totalCount}</span>
                        <span className="metric-label">Total Articles Ingested</span>
                    </div>

                    <div className="distribution-list">
                        <h3>Category Distribution Share</h3>

                        <div className="chart-container" style={{ width: '100%', height: 180, margin: '1rem 0 1.5rem 0' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="techGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="var(--tech-color)" stopOpacity={1} />
                                            <stop offset="100%" stopColor="var(--tech-color)" stopOpacity={0.2} />
                                        </linearGradient>
                                        <linearGradient id="financeGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="var(--finance-color)" stopOpacity={1} />
                                            <stop offset="100%" stopColor="var(--finance-color)" stopOpacity={0.2} />
                                        </linearGradient>
                                        <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="var(--health-color)" stopOpacity={1} />
                                            <stop offset="100%" stopColor="var(--health-color)" stopOpacity={0.2} />
                                        </linearGradient>
                                        <linearGradient id="sportsGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="var(--sports-color)" stopOpacity={1} />
                                            <stop offset="100%" stopColor="var(--sports-color)" stopOpacity={0.2} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                                    <Tooltip
                                        contentStyle={{
                                            background: 'var(--tooltip-bg)',
                                            border: '1px solid var(--tooltip-border)',
                                            borderRadius: '12px',
                                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
                                            padding: '0.75rem 1rem'
                                        }}
                                        labelStyle={{ color: 'var(--tooltip-label)', fontWeight: 'calc(600)', fontFamily: 'Space Grotesk' }}
                                        itemStyle={{ color: 'var(--tooltip-value)', fontSize: '0.9rem' }}
                                        cursor={{ fill: 'var(--text-glow)' }}
                                        formatter={(value, name) => [value, name === 'count' ? 'Count' : 'Percentage']}
                                    />
                                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {data.map((item) => (
                            <div key={item.category} className="distribution-item">
                                <div className="distribution-info">
                                    <span className="category-name">{item.category}</span>
                                    <span className="category-meta">
                                        <strong>{item.count}</strong> articles ({item.percentageShare}%)
                                    </span>
                                </div>
                                <div className="ratio-bar-bg">
                                    <div
                                        className={`ratio-bar-fill ratio-bar-${item.category.toLowerCase()}`}
                                        style={{ width: `${item.percentageShare}%` }}
                                    ></div>
                                </div>
                                <div className="last-updated">
                                    Last Ingest: {new Date(item.lastUpdated).toLocaleTimeString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnalyticsDashboard;

