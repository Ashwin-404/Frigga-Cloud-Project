import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api/axios';
import { STATUS_COLORS } from '../constants';
import DriveForm from '../components/DriveForm';
import Alert from '../components/Alert';

const STATUSES = ['applied', 'shortlisted', 'rejected', 'selected'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [drives, setDrives] = useState([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // null = hidden, {} = new, drive = edit
  const [selected, setSelected] = useState(null); // drive whose applicants are shown
  const [applicants, setApplicants] = useState([]);
  const [msg, setMsg] = useState({ type: 'danger', text: '' });

  const fail = (x) => setMsg({ type: 'danger', text: errMsg(x) });

  const load = useCallback(async () => {
    try {
      const [s, d] = await Promise.all([api.get('/applications/stats'), api.get('/drives', { params: q ? { q } : {} })]);
      setStats(s.data);
      setDrives(d.data.drives);
    } catch (x) {
      fail(x);
    }
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const save = async (data) => {
    try {
      if (form._id) await api.put(`/drives/${form._id}`, data);
      else await api.post('/drives', data);
    } catch (x) {
      throw new Error(errMsg(x)); // shown inside the form
    }
    setForm(null);
    setMsg({ type: 'success', text: 'Drive saved' });
    load();
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete "${d.company} – ${d.title}" and all its applications?`)) return;
    try {
      await api.delete(`/drives/${d._id}`);
      if (selected?._id === d._id) setSelected(null);
      setMsg({ type: 'success', text: 'Drive deleted' });
      load();
    } catch (x) {
      fail(x);
    }
  };

  const viewApplicants = async (d) => {
    try {
      const { data } = await api.get(`/applications/drive/${d._id}`);
      setSelected(d);
      setApplicants(data.applications);
    } catch (x) {
      fail(x);
    }
  };

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/applications/${id}/status`, { status });
      setApplicants(applicants.map((a) => (a._id === id ? { ...a, status } : a)));
      load();
    } catch (x) {
      fail(x);
    }
  };

  return (
    <div className="container py-4">
      <h3 className="mb-3">Admin dashboard</h3>
      {stats && (
        <div className="row g-3 mb-4">
          {[['Students', stats.students], ['Drives', stats.drives], ['Applications', stats.applications], ['Selected', stats.selected]].map(([k, v]) => (
            <div className="col-6 col-md-3" key={k}><div className="card text-center"><div className="card-body py-3"><div className="fs-3 fw-semibold">{v}</div><div className="text-muted small">{k}</div></div></div></div>
          ))}
        </div>
      )}
      <Alert type={msg.type}>{msg.text}</Alert>

      {form && <DriveForm initial={form._id ? form : null} onSubmit={save} onCancel={() => setForm(null)} key={form._id || 'new'} />}

      <div className="d-flex justify-content-between mb-2 gap-2">
        <input className="form-control w-auto" placeholder="Search drives" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-primary" onClick={() => setForm({})}>Add drive</button>
      </div>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead><tr><th>Company</th><th>Role</th><th>Min CGPA</th><th>Departments</th><th>Deadline</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {drives.length === 0 && <tr><td colSpan="7" className="text-muted">No drives yet. Add one to get started.</td></tr>}
            {drives.map((d) => (
              <tr key={d._id}>
                <td>{d.company}</td><td>{d.title}</td><td>{d.minCgpa}</td>
                <td>{d.allowedDepartments.length ? d.allowedDepartments.join(', ') : 'All'}</td>
                <td>{new Date(d.deadline).toLocaleDateString()}</td>
                <td><span className={`badge text-bg-${STATUS_COLORS[d.status]}`}>{d.status}</span></td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => viewApplicants(d)}>Applicants</button>
                  <button className="btn btn-sm btn-outline-primary me-1" onClick={() => { setForm(d); window.scrollTo(0, 0); }}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(d)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="card card-body mt-4">
          <h5>Applicants: {selected.company} – {selected.title}</h5>
          {applicants.length === 0 ? <p className="text-muted mb-0">No applications yet.</p> : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead><tr><th>Name</th><th>Email</th><th>Dept</th><th>CGPA</th><th>Skills</th><th>Status</th></tr></thead>
                <tbody>
                  {applicants.map((a) => (
                    <tr key={a._id}>
                      <td>{a.student?.name}</td><td>{a.student?.email}</td><td>{a.student?.department}</td><td>{a.student?.cgpa}</td>
                      <td>{a.student?.skills?.join(', ')}</td>
                      <td>
                        <select className={`form-select form-select-sm border-${STATUS_COLORS[a.status]}`} value={a.status} onChange={(e) => setStatus(a._id, e.target.value)}>
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
