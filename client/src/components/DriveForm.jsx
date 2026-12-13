import { useState } from 'react';
import Alert from './Alert';

const blank = { company: '', title: '', description: '', location: '', package: 0, minCgpa: 0, allowedDepartments: '', deadline: '', status: 'open' };

export default function DriveForm({ initial, onSubmit, onCancel }) {
  const [f, setF] = useState(
    initial
      ? { ...blank, ...initial, allowedDepartments: (initial.allowedDepartments || []).join(', '), deadline: (initial.deadline || '').slice(0, 10) }
      : blank
  );
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await onSubmit({ ...f, package: Number(f.package), minCgpa: Number(f.minCgpa) });
    } catch (x) {
      setErr(x.message);
    }
  };

  return (
    <form onSubmit={submit} className="card card-body mb-4">
      <h5>{initial ? 'Edit drive' : 'New drive'}</h5>
      <Alert>{err}</Alert>
      <div className="row g-2">
        <div className="col-md-6"><label className="form-label">Company</label><input className="form-control" required value={f.company} onChange={set('company')} /></div>
        <div className="col-md-6"><label className="form-label">Job title</label><input className="form-control" required value={f.title} onChange={set('title')} /></div>
        <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows="2" value={f.description} onChange={set('description')} /></div>
        <div className="col-md-3"><label className="form-label">Location</label><input className="form-control" value={f.location} onChange={set('location')} /></div>
        <div className="col-md-3"><label className="form-label">Package (LPA)</label><input type="number" min="0" step="0.1" className="form-control" value={f.package} onChange={set('package')} /></div>
        <div className="col-md-3"><label className="form-label">Min CGPA</label><input type="number" min="0" max="10" step="0.1" className="form-control" value={f.minCgpa} onChange={set('minCgpa')} /></div>
        <div className="col-md-3"><label className="form-label">Deadline</label><input type="date" required className="form-control" value={f.deadline} onChange={set('deadline')} /></div>
        <div className="col-md-9"><label className="form-label">Allowed departments (comma separated, empty = all)</label><input className="form-control" placeholder="CSE, IT" value={f.allowedDepartments} onChange={set('allowedDepartments')} /></div>
        <div className="col-md-3"><label className="form-label">Status</label><select className="form-select" value={f.status} onChange={set('status')}><option value="open">open</option><option value="closed">closed</option></select></div>
      </div>
      <div className="mt-3 d-flex gap-2">
        <button className="btn btn-primary" type="submit">{initial ? 'Save changes' : 'Create drive'}</button>
        <button className="btn btn-outline-secondary" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
