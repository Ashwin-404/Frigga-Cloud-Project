import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api/axios';
import { DEPARTMENTS } from '../constants';
import DriveCard from '../components/DriveCard';
import Alert from '../components/Alert';

export default function Drives() {
  const [drives, setDrives] = useState([]);
  const [filters, setFilters] = useState({ q: '', department: '', status: '', eligible: false });
  const [msg, setMsg] = useState({ type: 'danger', text: '' });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const params = { ...filters, eligible: filters.eligible || undefined };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get('/drives', { params });
      setDrives(data.drives);
    } catch (x) {
      setMsg({ type: 'danger', text: errMsg(x) });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // debounce search/filter changes
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const apply = async (driveId) => {
    setBusy(true);
    try {
      await api.post('/applications', { driveId });
      setMsg({ type: 'success', text: 'Application submitted' });
      await load();
    } catch (x) {
      setMsg({ type: 'danger', text: errMsg(x) });
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <div className="container py-4">
      <h3 className="mb-3">Placement drives</h3>
      <div className="row g-2 mb-3">
        <div className="col-md-4"><input className="form-control" placeholder="Search company or role" value={filters.q} onChange={set('q')} /></div>
        <div className="col-md-3"><select className="form-select" value={filters.department} onChange={set('department')}><option value="">All departments</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div className="col-md-2"><select className="form-select" value={filters.status} onChange={set('status')}><option value="">Any status</option><option value="open">Open</option><option value="closed">Closed</option></select></div>
        <div className="col-md-3 d-flex align-items-center"><div className="form-check"><input id="elig" type="checkbox" className="form-check-input" checked={filters.eligible} onChange={set('eligible')} /><label htmlFor="elig" className="form-check-label">Only drives I'm eligible for</label></div></div>
      </div>
      <Alert type={msg.type}>{msg.text}</Alert>
      {loading ? <p>Loading…</p> : drives.length === 0 ? <p className="text-muted">No drives match your filters.</p> : (
        <div className="row g-3">
          {drives.map((d) => <div className="col-md-6 col-lg-4" key={d._id}><DriveCard drive={d} onApply={apply} busy={busy} /></div>)}
        </div>
      )}
    </div>
  );
}
