import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { resumeApi, errorMessage } from '../api/client.js';
import ResumeForm from '../components/ResumeForm.jsx';
import ResumePreview from '../components/ResumePreview.jsx';

const AUTOSAVE_DELAY = 1200; // ms after the last keystroke

export default function Editor() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | saving | saved | error
  const [error, setError] = useState('');
  const dirty = useRef(false);
  const timer = useRef(null);

  // Load the resume
  useEffect(() => {
    resumeApi
      .get(id)
      .then(setResume)
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  const save = useCallback(
    async (data) => {
      setStatus('saving');
      try {
        const { _id, user, createdAt, updatedAt, __v, ...payload } = data;
        await resumeApi.update(id, payload);
        dirty.current = false;
        setStatus('saved');
      } catch (err) {
        setStatus('error');
        setError(errorMessage(err));
      }
    },
    [id]
  );

  // Debounced autosave whenever the resume changes after the first load
  useEffect(() => {
    if (!resume || !dirty.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(resume), AUTOSAVE_DELAY);
    return () => clearTimeout(timer.current);
  }, [resume, save]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handler = (e) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const update = (updater) => {
    dirty.current = true;
    setStatus('idle');
    setResume((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
  };

  if (error && !resume) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to="/">← Back to dashboard</Link>
      </div>
    );
  }
  if (!resume) return <p className="muted">Loading resume…</p>;

  const statusText = {
    idle: dirty.current ? 'Unsaved changes' : '',
    saving: 'Saving…',
    saved: 'All changes saved',
    error: 'Save failed',
  }[status];

  return (
    <div className="editor">
      <div className="toolbar no-print">
        <Link to="/" className="muted">← Dashboard</Link>
        <input
          className="title-input"
          value={resume.title}
          onChange={(e) => update({ title: e.target.value })}
          aria-label="Resume title"
        />
        <select value={resume.template} onChange={(e) => update({ template: e.target.value })}>
          <option value="classic">Classic template</option>
          <option value="modern">Modern template</option>
        </select>
        <span className={`status ${status}`}>{statusText}</span>
        <button className="btn btn-ghost" onClick={() => save(resume)}>Save now</button>
        <button className="btn" onClick={() => window.print()}>Download PDF</button>
      </div>

      <div className="editor-body">
        <div className="editor-form no-print">
          <ResumeForm resume={resume} onChange={update} />
        </div>
        <div className="editor-preview">
          <ResumePreview resume={resume} />
        </div>
      </div>
    </div>
  );
}
