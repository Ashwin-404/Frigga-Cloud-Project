import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';
import Alert from '../components/Alert';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const u = await login(f.email, f.password);
      nav(u.role === 'admin' ? '/admin' : '/drives');
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <h3 className="mt-5 mb-3">Log in</h3>
      <Alert>{err}</Alert>
      <form onSubmit={submit}>
        <label className="form-label">Email</label>
        <input type="email" required className="form-control mb-3" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <label className="form-label">Password</label>
        <input type="password" required className="form-control mb-3" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <button className="btn btn-primary w-100" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-3 small">New student? <Link to="/register">Create an account</Link></p>
    </div>
  );
}
