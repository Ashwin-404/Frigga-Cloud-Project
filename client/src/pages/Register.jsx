import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';
import { DEPARTMENTS } from '../constants';
import Alert from '../components/Alert';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', department: 'CSE', cgpa: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await register({ ...f, cgpa: f.cgpa === '' ? 0 : Number(f.cgpa) });
      nav('/drives');
    } catch (x) {
      setErr(errMsg(x));
    }
  };

  return (
    <div className="container" style={{ maxWidth: 460 }}>
      <h3 className="mt-5 mb-3">Create student account</h3>
      <Alert>{err}</Alert>
      <form onSubmit={submit}>
        <label className="form-label">Full name</label>
        <input required className="form-control mb-3" value={f.name} onChange={set('name')} />
        <label className="form-label">Email</label>
        <input type="email" required className="form-control mb-3" value={f.email} onChange={set('email')} />
        <label className="form-label">Password (min 6 characters)</label>
        <input type="password" required minLength={6} className="form-control mb-3" value={f.password} onChange={set('password')} />
        <div className="row">
          <div className="col"><label className="form-label">Department</label>
            <select className="form-select mb-3" value={f.department} onChange={set('department')}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div className="col"><label className="form-label">CGPA</label>
            <input type="number" min="0" max="10" step="0.01" className="form-control mb-3" value={f.cgpa} onChange={set('cgpa')} /></div>
        </div>
        <button className="btn btn-primary w-100">Register</button>
      </form>
      <p className="mt-3 small">Already registered? <Link to="/login">Log in</Link></p>
    </div>
  );
}
