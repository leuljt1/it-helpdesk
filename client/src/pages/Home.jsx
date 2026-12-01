import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { request } from '../api';

export default function Home() {
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams({ page });
    if (status) params.set('status', status);
    if (priority) params.set('priority', priority);
    if (search) params.set('search', search);
    setLoading(true);
    request(`/tickets?${params}`)
      .then((data) => {
        setTickets(data.tickets);
        setPages(data.pages);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, priority, search, page]);

  const logout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="container wide">
      <h2>Welcome, {user.name}</h2>
      <p>Role: {user.role}</p>
      <Link to="/tickets/new">
        <button>Submit a ticket</button>
      </Link>
      <Link to="/assets">
        <button className="secondary">Assets</button>
      </Link>
      <button className="secondary" onClick={logout}>
        Logout
      </button>

      <h3>{user.role === 'admin' ? 'All tickets' : 'My tickets'}</h3>

      <form className="filters" onSubmit={onSearch}>
        <input
          placeholder="Search by title..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" style={{ margin: 0 }}>Search</button>
      </form>

      <div className="filters">
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={priority}
          onChange={(e) => { setPriority(e.target.value); setPage(1); }}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && tickets.length === 0 && <p>No tickets found.</p>}

      {tickets.map((t) => (
        <Link key={t._id} to={`/tickets/${t._id}`} className="ticket-row">
          <strong>{t.title}</strong>
          <div>
            <span className={`badge ${t.priority}`}>{t.priority}</span>
            <span className="badge">{t.status.replace('_', ' ')}</span>
            <span className="badge">{t.category}</span>
            {user.role === 'admin' && t.createdBy && (
              <small>by {t.createdBy.name}</small>
            )}
          </div>
        </Link>
      ))}

      <div>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span style={{ margin: '0 12px' }}>
          Page {page} of {Math.max(pages, 1)}
        </span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}