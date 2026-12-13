import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/axios';
import { STATUS_COLORS } from '../constants';
import Alert from '../components/Alert';

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/applications/mine').then((r) => setApps(r.data.applications)).catch((x) => setErr(errMsg(x))).finally(() => setLoading(false));
  }, []);

  return (
    <div className="container py-4">
      <h3 className="mb-3">My applications</h3>
      <Alert>{err}</Alert>
      {loading ? <p>Loading…</p> : apps.length === 0 ? <p className="text-muted">You haven't applied to any drive yet.</p> : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Company</th><th>Role</th><th>Package</th><th>Applied on</th><th>Status</th></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id}>
                  <td>{a.drive?.company ?? <em>Drive removed</em>}</td>
                  <td>{a.drive?.title}</td>
                  <td>{a.drive ? `${a.drive.package} LPA` : ''}</td>
                  <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                  <td><span className={`badge text-bg-${STATUS_COLORS[a.status]}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
