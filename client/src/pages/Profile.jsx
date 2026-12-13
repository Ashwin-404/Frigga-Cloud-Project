import { useState } from 'react';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS } from '../constants';
import Alert from '../components/Alert';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user.name, department: user.department || 'CSE', cgpa: user.cgpa, skills: (user.skills || []).join(', ') });
  const [msg, setMsg] = useState({ type: 'success', text: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/students/profile', { ...f, cgpa: Number(f.cgpa) });
      setUser(data.user);
      setMsg({ type: 'success', text: 'Profile saved' });
    } catch (x) {
      setMsg({ type: 'danger', text: errMsg(x) });
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: 560 }}>
      <h3>My profile</h3>
      <p className="text-muted small">{user.email} · Your CGPA and department decide which drives you can apply to.</p>
      <Alert type={msg.type}>{msg.text}</Alert>
      <form onSubmit={submit}>
        <label className="form-label">Name</label>
        <input required className="form-control mb-3" value={f.name} onChange={set('name')} />
        <div className="row">
          <div className="col"><label className="form-label">Department</label>
            <select className="form-select mb-3" value={f.department} onChange={set('department')}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div className="col"><label className="form-label">CGPA</label>
            <input type="number" min="0" max="10" step="0.01" className="form-control mb-3" value={f.cgpa} onChange={set('cgpa')} /></div>
        </div>
        <label className="form-label">Skills (comma separated)</label>
        <input className="form-control mb-3" placeholder="React, Node.js, MongoDB" value={f.skills} onChange={set('skills')} />
        <button className="btn btn-primary">Save profile</button>
      </form>
    </div>
  );
}
