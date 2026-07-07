import React, { useState, useEffect } from 'react';
import { fetchNews, fetchNewsSources } from '../services/api';

const NewsList = () => {
    const [articles, setArticles] = useState([]);
    const [sources, setSources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [category, setCategory] = useState('');
    const [source, setSource] = useState('');
    const [selectedArticle, setSelectedArticle] = useState(null);
    const limit = 5;

    const loadNews = async (isSilent = false) => {
        if (!isSilent) setLoading(true);
        setError(null);
        try {
            const params = { page, limit };
            if (category) params.category = category;
            if (source) params.source = source;

            const response = await fetchNews(params);
            if (response && response.status === 'success') {
                setArticles(response.data);
                setTotalPages(response.pagination?.totalPages || 1);
            }

            const sourcesRep = await fetchNewsSources();
            if (sourcesRep && sourcesRep.status === 'success') {
                setSources(sourcesRep.data || []);
            }
        } catch (err) {
            setError(err.message || 'Failed to load news');
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    useEffect(() => {
        loadNews();
        const interval = setInterval(() => {
            loadNews(true);
        }, 5000);
        return () => clearInterval(interval);
    }, [page, category, source]);

    const handleCategoryChange = (e) => {
        setCategory(e.target.value);
        setPage(1);
    };

    const handleSourceChange = (e) => {
        setSource(e.target.value);
        setPage(1);
    };

    return (
        <div className="card news-card">
            <div className="card-header">
                <h2>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px', verticalAlign: '-3px', color: 'var(--primary-color)' }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                    Live Broadcast Feed
                </h2>
                <button className="btn btn-secondary btn-sm" onClick={() => loadNews(false)}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px' }}><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                    Refresh
                </button>
            </div>

            {/* Filter Toolbar */}
            <div className="filter-bar">
                <div className="form-group flex-1">
                    <select value={category} onChange={handleCategoryChange} className="form-control">
                        <option value="">
                            All Categories
                        </option>
                        <option value="Technology">Technology</option>
                        <option value="Finance">Finance</option>
                        <option value="Health">Health</option>
                        <option value="Sports">Sports</option>
                    </select>
                </div>
                <div className="form-group flex-1">
                    <select value={source} onChange={handleSourceChange} className="form-control">
                        <option value="">
                            All Sources
                        </option>
                        {sources.map(src => (
                            <option key={src} value={src}>{src}</option>
                        ))}
                    </select>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Syncing feed with DB...</p>
                </div>
            ) : articles.length === 0 ? (
                <div className="empty-state">
                    No articles found matching filters.
                </div>
            ) : (
                <div className="news-feed">
                    {articles.map((art) => (
                        <div key={art._id} className="news-item" onClick={() => setSelectedArticle(art)}>
                            <div className="news-item-header">
                                <span className={`badge badge-${art.category.toLowerCase()}`}>
                                    {art.category}
                                </span>
                                <span className="source-label">
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px', opacity: 0.8 }}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
                                    {art.source}
                                </span>
                                <span className="timestamp-label">
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px', opacity: 0.8 }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                                    {new Date(art.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <h3 className="news-item-title">{art.title}</h3>
                            <p className="news-item-content">{art.content}</p>
                            {art.tags && art.tags.length > 0 && (
                                <div className="news-item-tags">
                                    {art.tags.map((tag) => (
                                        <span key={tag} className="tag-pill">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination Footer */}
            <div className="card-footer pagination-bar">
                <button
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(p - 1, 1))}
                >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', verticalAlign: '-1px' }}><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    Previous
                </button>
                <span className="page-indicator">
                    Page {page} of {totalPages}
                </span>
                <button
                    className="btn btn-secondary btn-sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                >
                    Next
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '6px', verticalAlign: '-1px' }}><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </button>
            </div>

            {/* Modal Overlay */}
            {selectedArticle && (
                <div className="modal-overlay" onClick={() => setSelectedArticle(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header-section">
                            <span className={`badge badge-${selectedArticle.category.toLowerCase()}`} style={{ marginBottom: '0.75rem' }}>
                                {selectedArticle.category}
                            </span>
                            <h2 style={{ fontSize: '1.45rem', margin: 0, paddingRight: '2rem' }}>{selectedArticle.title}</h2>
                            <button className="modal-close-btn" onClick={() => setSelectedArticle(null)} aria-label="Close modal">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>
                        <div className="modal-body">
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                                <span><strong>Source:</strong> {selectedArticle.source}</span>
                                <span><strong>Timestamp:</strong> {new Date(selectedArticle.timestamp).toLocaleString()}</span>
                            </div>
                            <p style={{ whiteSpace: 'pre-wrap' }}>{selectedArticle.content}</p>
                            {selectedArticle.tags && selectedArticle.tags.length > 0 && (
                                <div style={{ marginTop: '2rem' }}>
                                    <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>Associated Tags</h4>
                                    <div className="news-item-tags">
                                        {selectedArticle.tags.map(tag => (
                                            <span key={tag} className="tag-pill">#{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedArticle(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NewsList;
