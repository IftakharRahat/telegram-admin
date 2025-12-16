import { useState, useEffect } from 'react';

interface Stats {
    overview: {
        total_threads: number;
        open_threads: number;
        total_agents: number;
        online_agents: number;
    };
    category_stats: Array<{
        category_id: string;
        contact_count: number;
        categories: { title: string };
    }>;
    recent_activity: Array<{
        id: string;
        status: string;
        created_at: string;
        users: { username: string };
        categories: { title: string };
    }>;
}

export default function Dashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('admin_token');
            const apiUrl = import.meta.env.VITE_API_URL || '';
            const response = await fetch(`${apiUrl}/api/v1/admin/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.status === 401) {
                localStorage.removeItem('admin_token');
                window.location.reload();
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to fetch stats');
            }

            const data = await response.json();
            setStats(data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="empty-state">
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h2>Dashboard</h2>
                <p>Overview of your chat system</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Total Chats</div>
                    <div className="stat-value">{stats?.overview?.total_threads || 0}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Open Chats</div>
                    <div className="stat-value">{stats?.overview?.open_threads || 0}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Agents</div>
                    <div className="stat-value">{stats?.overview?.total_agents || 0}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Online Agents</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>
                        {stats?.overview?.online_agents || 0}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="card">
                    <div className="card-header">
                        <h3>Category Usage</h3>
                    </div>
                    <div className="card-body">
                        {stats?.category_stats && stats.category_stats.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {stats.category_stats.slice(0, 5).map((cat, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span>{cat.categories?.title || 'Unknown'}</span>
                                        <span className="badge badge-info">{cat.contact_count} contacts</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-secondary)' }}>No category data yet</p>
                        )}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3>Recent Activity</h3>
                    </div>
                    <div className="card-body">
                        {stats?.recent_activity && stats.recent_activity.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {stats.recent_activity.slice(0, 5).map((activity) => (
                                    <div key={activity.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        padding: '0.5rem 0',
                                        borderBottom: '1px solid var(--border)'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 500 }}>{activity.users?.username || 'Anonymous'}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                {activity.categories?.title}
                                            </div>
                                        </div>
                                        <span className={`badge ${activity.status === 'open' ? 'badge-success' : 'badge-warning'}`}>
                                            {activity.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-secondary)' }}>No recent activity</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
