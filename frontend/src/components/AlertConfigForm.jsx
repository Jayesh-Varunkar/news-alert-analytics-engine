import React, { useState, useEffect } from 'react';
import { registerAlertRule, fetchAlertsStatus } from '../services/api';

const AlertConfigForm = () => {
    const [category, setCategory] = useState('Technology');
    const [threshold, setThreshold] = useState(5);
    const [windowMinutes, setWindowMinutes] = useState(10);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    // Status check variables
    const [triggeredAlerts, setTriggeredAlerts] = useState([]);
    const [alertStatus, setAlertStatus] = useState('clear');

    const loadAlertStatus = async () => {
        setLoading(true);
        try {
            const response = await fetchAlertsStatus();
            if (response && response.status === 'success') {
                setTriggeredAlerts(response.triggeredAlerts || []);
                setAlertStatus(response.alertStatus || 'clear');
            }
        } catch (err) {
            console.error('Failed to load alert status:', err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage(null);
        setError(null);

        // Client-side validations
        const parsedThreshold = parseInt(threshold, 10);
        const parsedWindowMinutes = parseInt(windowMinutes, 10);

        if (!category || !['Technology', 'Finance', 'Health', 'Sports'].includes(category)) {
            setError('Please select a valid category (Technology, Finance, Health, or Sports).');
            setSubmitting(false);
            return;
        }

        if (isNaN(parsedThreshold) || parsedThreshold < 1 || String(threshold).includes('.')) {
            setError('Threshold Count must be a positive integer greater than or equal to 1.');
            setSubmitting(false);
            return;
        }

        if (isNaN(parsedWindowMinutes) || parsedWindowMinutes < 1 || String(windowMinutes).includes('.')) {
            setError('Sliding Window must be a positive integer greater than or equal to 1.');
            setSubmitting(false);
            return;
        }

        try {
            const response = await registerAlertRule({
                category,
                threshold: parsedThreshold,
                windowMinutes: parsedWindowMinutes
            });
            if (response && response.status === 'success') {
                setMessage('Alert rule configured successfully!');
                loadAlertStatus();
            }
        } catch (err) {
            setError(err.message || 'Validation error saving rule');
            // If validation details exist, map them
            if (err.details && Array.isArray(err.details)) {
                const fieldErrors = err.details.map(d => `${d.field}: ${d.message}`).join(', ');
                setError(`Validation failed - ${fieldErrors}`);
            }
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        loadAlertStatus();
        // Query threshold matchings status every 5 seconds
        const interval = setInterval(loadAlertStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="card alert-card">
            <div className="card-header">
                <h2>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px', verticalAlign: '-3px', color: 'var(--primary-color)' }}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    Alert Configuration
                </h2>
                <span className={`status-badge status-${alertStatus}`}>
                    {alertStatus}
                </span>
            </div>

            {/* Triggered Alerts Alert Panel */}
            <div className="alert-notifications">
                <h3>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: '-2px' }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    Active Triggers
                </h3>
                {loading && triggeredAlerts.length === 0 ? (
                    <div className="loading-container" style={{ padding: '1rem' }}>
                        <div className="spinner" style={{ width: '1.5rem', height: '1.5rem', borderWidth: '3.5px' }}></div>
                    </div>
                ) : triggeredAlerts.length === 0 ? (
                    <div className="empty-state" style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'left', border: 'none', margin: '0' }}>
                        All monitored categories operating below threshold limits.
                    </div>
                ) : (
                    <div className="triggered-list">
                        {triggeredAlerts.map(alert => (
                            <div key={alert.category} className="triggered-item">
                                <strong>{alert.category}</strong>: {alert.currentCount} hits / last {alert.windowMinutes}m (limit {alert.threshold})
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="alert-form">
                <h3>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: '-2px' }}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                    Category Directives
                </h3>

                {message && <div className="alert alert-success">{message}</div>}
                {error && <div className="alert alert-error">{error}</div>}

                <div className="form-grid">
                    <div className="form-group">
                        <label>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px' }}><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
                            Category Focus
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="form-control"
                        >
                            <option value="Technology">Technology</option>
                            <option value="Finance">Finance</option>
                            <option value="Health">Health</option>
                            <option value="Sports">Sports</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px' }}><line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="20" y2="15"></line><line x1="10" y1="3" x2="8" y2="21"></line><line x1="16" y1="3" x2="14" y2="21"></line></svg>
                            Limit Count Threshold
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={threshold}
                            onChange={(e) => setThreshold(e.target.value)}
                            className="form-control"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px' }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            Time Window (Minutes)
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={windowMinutes}
                            onChange={(e) => setWindowMinutes(e.target.value)}
                            className="form-control"
                            required
                        />
                    </div>
                </div>

                <div style={{ marginTop: '1.5rem' }}>
                    <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                        {submitting ? 'Updating Rules...' : 'Save Monitoring Rule'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AlertConfigForm;

