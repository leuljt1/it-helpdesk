import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../api';

const emptyForm = {
  name: '',
  type: 'laptop',
  serialNumber: '',
  condition: 'good',
  purchaseDate: '',
  assignedTo: '',
};

export default function Assets() {
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user.role === 'admin';

  const [assets, setAssets] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAssets = async () => {
    try {
      setAssets(await request(isAdmin ? '/assets' : '/assets/mine'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
    if (isAdmin) {
      request('/users/all')
        .then(setUsers)
        .catch((err) => setError(err.message));
    }
    // eslint-disable-next-line
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const body = {
      ...form,
      assignedTo: form.assignedTo || null,
      purchaseDate: form.purchaseDate || null,
    };
    try {
      if (editingId) {
        await request(`/assets/${editingId}`, 'PUT', body);
      } else {
        await request('/assets', 'POST', body);
      }
      setForm(emptyForm);
      setEditingId(null);
      loadAssets();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (a) => {
    setEditingId(a._id);
    setForm({
      name: a.name,
      type: a.type,
      serialNumber: a.serialNumber || '',
      condition: a.condition,
      purchaseDate: a.purchaseDate ? a.purchaseDate.slice(0, 10) : '',
      assignedTo: a.assignedTo ? a.assignedTo._id : '',
    });
    window.scrollTo(0, 0);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this asset?')) return;
    setError('');
    try {
      await request(`/assets/${id}`, 'DELETE');
      loadAssets();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container xwide">
      <Link to="/">&larr; Back to tickets</Link>
      <h2>{isAdmin ? 'Assets' : 'My assets'}</h2>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="admin-box">
          <strong>{editingId ? 'Edit asset' : 'Add asset'}</strong>
          <div className="asset-form">
            <div>
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label>Type</label>
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="laptop">Laptop</option>
                <option value="phone">Phone</option>
                <option value="monitor">Monitor</option>
                <option value="license">License</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label>Serial number</label>
              <input
                name="serialNumber"
                value={form.serialNumber}
                onChange={handleChange}
              />
            </div>
            <div>
              <label>Condition</label>
              <select name="condition" value={form.condition} onChange={handleChange}>
                <option value="new">New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>
            <div>
              <label>Purchase date</label>
              <input
                type="date"
                name="purchaseDate"
                value={form.purchaseDate}
                onChange={handleChange}
              />
            </div>
            <div>
              <label>Assigned to</label>
              <select name="assignedTo" value={form.assignedTo} onChange={handleChange}>
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit">{editingId ? 'Save changes' : 'Add asset'}</button>
          {editingId && (
            <button type="button" className="secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </form>
      )}

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && assets.length === 0 && <p>No assets found.</p>}

      {assets.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Serial</th>
                <th>Condition</th>
                <th>Purchased</th>
                {isAdmin && <th>Assigned to</th>}
                {isAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td>
                  <td>{a.type}</td>
                  <td>{a.serialNumber || '-'}</td>
                  <td>{a.condition}</td>
                  <td>
                    {a.purchaseDate
                      ? new Date(a.purchaseDate).toLocaleDateString()
                      : '-'}
                  </td>
                  {isAdmin && (
                    <td>{a.assignedTo ? a.assignedTo.name : 'Unassigned'}</td>
                  )}
                  {isAdmin && (
                    <td>
                      <button className="small" onClick={() => startEdit(a)}>
                        Edit
                      </button>
                      <button
                        className="small danger"
                        onClick={() => remove(a._id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}