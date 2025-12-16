import { useState, useEffect } from 'react';

interface Customer {
    id: string;
    username: string;
    site_origin: string;
    created_at: string;
    last_seen_at: string;
    analytics: Array<{
        category_id: string;
        contact_count: number;
        last_contacted_at: string;
        categories: { title: string };
    }>;
}

export default function Customers() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const token = localStorage.getItem('admin_token');
            const apiUrl = import.meta.env.VITE_API_URL || '';
            const response = await fetch(`${apiUrl}/api/v1/admin/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            setCustomers(data.customers || []);
        } catch (error) {
            console.error('Failed to fetch customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTotalContacts = (analytics: Customer['analytics']) => {
        return analytics?.reduce((sum, a) => sum + a.contact_count, 0) || 0;
    };

    if (loading) {
        return <div className="empty-state"><p>Loading customers...</p></div>;
    }

    return (
        <div>
            <div className="page-header">
                <h2>Customers</h2>
                <p>View customer history and analytics</p>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Site Origin</th>
                                <th>Total Contacts</th>
                                <th>Last Seen</th>
                                <th>First Contact</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                                        No customers yet. They will appear here when they start chatting.
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
                                    <tr key={customer.id}>
                                        <td style={{ fontWeight: 500 }}>{customer.username}</td>
                                        <td>
                                            <code style={{ fontSize: '0.75rem' }}>
                                                {customer.site_origin || 'Direct'}
                                            </code>
                                        </td>
                                        <td>
                                            <span className="badge badge-info">
                                                {getTotalContacts(customer.analytics)} contacts
                                            </span>
                                        </td>
                                        <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {formatDate(customer.last_seen_at)}
                                        </td>
                                        <td style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {formatDate(customer.created_at)}
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-secondary"
                                                onClick={() => setSelectedCustomer(customer)}
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedCustomer && (
                <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Customer Details</h3>
                            <button className="btn btn-secondary" onClick={() => setSelectedCustomer(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>
                                    {selectedCustomer.username}
                                </h4>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                    {selectedCustomer.site_origin || 'Direct contact'}
                                </p>
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '1rem',
                                marginBottom: '1.5rem'
                            }}>
                                <div className="stat-card" style={{ padding: '1rem' }}>
                                    <div className="stat-label">Total Contacts</div>
                                    <div className="stat-value" style={{ fontSize: '1.5rem' }}>
                                        {getTotalContacts(selectedCustomer.analytics)}
                                    </div>
                                </div>
                                <div className="stat-card" style={{ padding: '1rem' }}>
                                    <div className="stat-label">Categories Used</div>
                                    <div className="stat-value" style={{ fontSize: '1.5rem' }}>
                                        {selectedCustomer.analytics?.length || 0}
                                    </div>
                                </div>
                            </div>

                            <h5 style={{ marginBottom: '0.75rem', fontWeight: 600 }}>Category Breakdown</h5>
                            {selectedCustomer.analytics && selectedCustomer.analytics.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {selectedCustomer.analytics.map((a, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                padding: '0.75rem',
                                                background: 'var(--background)',
                                                borderRadius: '0.5rem'
                                            }}
                                        >
                                            <div>
                                                <div style={{ fontWeight: 500 }}>{a.categories?.title || 'Unknown'}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                    Last: {formatDate(a.last_contacted_at)}
                                                </div>
                                            </div>
                                            <span className="badge badge-info">{a.contact_count}×</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-secondary)' }}>No category data available</p>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setSelectedCustomer(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
