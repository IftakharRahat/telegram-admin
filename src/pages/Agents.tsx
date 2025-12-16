import { useState, useEffect } from 'react';

interface Agent {
    id: string;
    telegram_user_id: number;
    name: string;
    email: string;
    is_online: boolean;
    handled_chats_count: number;
    created_at: string;
}

export default function Agents() {
    const [agents, setAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        telegram_user_id: ''
    });

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            const token = localStorage.getItem('admin_token');
            const apiUrl = import.meta.env.VITE_API_URL || '';
            const response = await fetch(`${apiUrl}/api/v1/agents`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            setAgents(data.agents || []);
        } catch (error) {
            console.error('Failed to fetch agents:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('admin_token');

        try {
            const apiUrl = import.meta.env.VITE_API_URL || '';
            const endpoint = editingAgent
                ? `${apiUrl}/api/v1/agents/${editingAgent.id}`
                : `${apiUrl}/api/v1/agents`;

            const response = await fetch(endpoint, {
                method: editingAgent ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    telegram_user_id: parseInt(formData.telegram_user_id)
                })
            });

            if (response.ok) {
                fetchAgents();
                closeModal();
            }
        } catch (error) {
            console.error('Failed to save agent:', error);
        }
    };

    const handleToggleOnline = async (agent: Agent) => {
        const token = localStorage.getItem('admin_token');
        try {
            const apiUrl = import.meta.env.VITE_API_URL || '';
            await fetch(`${apiUrl}/api/v1/agents/${agent.id}/toggle`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchAgents();
        } catch (error) {
            console.error('Failed to toggle agent status:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this agent?')) return;

        const token = localStorage.getItem('admin_token');
        try {
            const apiUrl = import.meta.env.VITE_API_URL || '';
            await fetch(`${apiUrl}/api/v1/agents/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchAgents();
        } catch (error) {
            console.error('Failed to delete agent:', error);
        }
    };

    const openModal = (agent?: Agent) => {
        if (agent) {
            setEditingAgent(agent);
            setFormData({
                name: agent.name,
                email: agent.email || '',
                telegram_user_id: agent.telegram_user_id.toString()
            });
        } else {
            setEditingAgent(null);
            setFormData({ name: '', email: '', telegram_user_id: '' });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingAgent(null);
        setFormData({ name: '', email: '', telegram_user_id: '' });
    };

    if (loading) {
        return <div className="empty-state"><p>Loading agents...</p></div>;
    }

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2>Agents</h2>
                    <p>Manage your support agents</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    + Add Agent
                </button>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Telegram ID</th>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Chats Handled</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {agents.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                                        No agents yet. Add your first agent!
                                    </td>
                                </tr>
                            ) : (
                                agents.map((agent) => (
                                    <tr key={agent.id}>
                                        <td style={{ fontWeight: 500 }}>{agent.name}</td>
                                        <td><code>{agent.telegram_user_id}</code></td>
                                        <td>{agent.email || '-'}</td>
                                        <td>
                                            <label className="toggle">
                                                <input
                                                    type="checkbox"
                                                    checked={agent.is_online}
                                                    onChange={() => handleToggleOnline(agent)}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </td>
                                        <td>{agent.handled_chats_count}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button className="btn btn-secondary" onClick={() => openModal(agent)}>
                                                    Edit
                                                </button>
                                                <button className="btn btn-danger" onClick={() => handleDelete(agent.id)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingAgent ? 'Edit Agent' : 'Add New Agent'}</h3>
                            <button className="btn btn-secondary" onClick={closeModal}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Name *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Telegram User ID *</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.telegram_user_id}
                                        onChange={(e) => setFormData({ ...formData, telegram_user_id: e.target.value })}
                                        placeholder="Get this from @userinfobot on Telegram"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingAgent ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
