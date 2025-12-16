import { useState, useEffect } from 'react';

interface Category {
    id: string;
    title: string;
    description: string;
    auto_answer: string;
    is_active: boolean;
    sort_order: number;
}

export default function Categories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        auto_answer: '',
        sort_order: 0
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const token = localStorage.getItem('admin_token');
            const apiUrl = import.meta.env.VITE_API_URL || '';
            const response = await fetch(`${apiUrl}/api/v1/admin/categories`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            setCategories(data.categories || []);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('admin_token');

        try {
            const apiUrl = import.meta.env.VITE_API_URL || '';
            const endpoint = editingCategory
                ? `${apiUrl}/api/v1/admin/categories/${editingCategory.id}`
                : `${apiUrl}/api/v1/admin/categories`;

            const response = await fetch(endpoint, {
                method: editingCategory ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                fetchCategories();
                closeModal();
            }
        } catch (error) {
            console.error('Failed to save category:', error);
        }
    };

    const handleToggleActive = async (category: Category) => {
        const token = localStorage.getItem('admin_token');
        try {
            const apiUrl = import.meta.env.VITE_API_URL || '';
            await fetch(`${apiUrl}/api/v1/admin/categories/${category.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ...category, is_active: !category.is_active })
            });
            fetchCategories();
        } catch (error) {
            console.error('Failed to toggle category:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category?')) return;

        const token = localStorage.getItem('admin_token');
        try {
            const apiUrl = import.meta.env.VITE_API_URL || '';
            await fetch(`${apiUrl}/api/v1/admin/categories/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchCategories();
        } catch (error) {
            console.error('Failed to delete category:', error);
        }
    };

    const openModal = (category?: Category) => {
        if (category) {
            setEditingCategory(category);
            setFormData({
                title: category.title,
                description: category.description || '',
                auto_answer: category.auto_answer || '',
                sort_order: category.sort_order
            });
        } else {
            setEditingCategory(null);
            setFormData({ title: '', description: '', auto_answer: '', sort_order: 0 });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({ title: '', description: '', auto_answer: '', sort_order: 0 });
    };

    if (loading) {
        return <div className="empty-state"><p>Loading categories...</p></div>;
    }

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2>Categories</h2>
                    <p>Manage support categories and auto-answers</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    + Add Category
                </button>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Order</th>
                                <th>Title</th>
                                <th>Description</th>
                                <th>Auto Answer</th>
                                <th>Active</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                                        No categories yet. Add your first category!
                                    </td>
                                </tr>
                            ) : (
                                categories.map((category) => (
                                    <tr key={category.id}>
                                        <td>{category.sort_order}</td>
                                        <td style={{ fontWeight: 500 }}>{category.title}</td>
                                        <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {category.description || '-'}
                                        </td>
                                        <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {category.auto_answer ? (
                                                <span className="badge badge-info">Has auto-answer</span>
                                            ) : '-'}
                                        </td>
                                        <td>
                                            <label className="toggle">
                                                <input
                                                    type="checkbox"
                                                    checked={category.is_active}
                                                    onChange={() => handleToggleActive(category)}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button className="btn btn-secondary" onClick={() => openModal(category)}>
                                                    Edit
                                                </button>
                                                <button className="btn btn-danger" onClick={() => handleDelete(category.id)}>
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
                            <h3>{editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
                            <button className="btn btn-secondary" onClick={closeModal}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Title *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="e.g., Payment Issues"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Brief description of this category"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Auto Answer</label>
                                    <textarea
                                        className="form-input form-textarea"
                                        value={formData.auto_answer}
                                        onChange={(e) => setFormData({ ...formData, auto_answer: e.target.value })}
                                        placeholder="Automatic reply shown to customers before connecting to an agent"
                                    />
                                    <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                                        This message will be shown to customers before "Talk to Agent" button
                                    </small>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Sort Order</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.sort_order}
                                        onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingCategory ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
