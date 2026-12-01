import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resumeApi, errorMessage } from '../api/client.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    resumeApi
      .list()
      .then(setResumes)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const createNew = async () => {
    try {
      const resume = await resumeApi.create({ title: 'My Resume' });
      navigate(`/resumes/${resume._id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const duplicate = async (id) => {
    try {
      await resumeApi.duplicate(id);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this resume? This cannot be undone.')) return;
    try {
      await resumeApi.remove(id);
      setResumes((list) => list.filter((r) => r._id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <section>
      <div className="page-header">
        <h1>My resumes</h1>
        <button className="btn" onClick={createNew}>+ New resume</button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading…</p>}
      {!loading && resumes.length === 0 && (
        <div className="empty">
          <p>You don't have any resumes yet.</p>
          <button className="btn" onClick={createNew}>Create your first resume</button>
        </div>
      )}

      <div className="grid">
        {resumes.map((r) => (
          <article key={r._id} className="card">
            <Link to={`/resumes/${r._id}`} className="card-title">{r.title}</Link>
            <p className="muted">
              {r.personal?.fullName || 'No name yet'}
              {r.personal?.jobTitle ? ` · ${r.personal.jobTitle}` : ''}
            </p>
            <p className="muted small">
              {r.template} template · updated {new Date(r.updatedAt).toLocaleDateString()}
            </p>
            <div className="row">
              <Link to={`/resumes/${r._id}`} className="btn btn-small">Edit</Link>
              <button className="btn btn-ghost btn-small" onClick={() => duplicate(r._id)}>Duplicate</button>
              <button className="btn btn-danger btn-small" onClick={() => remove(r._id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
