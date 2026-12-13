import { STATUS_COLORS } from '../constants';

export default function DriveCard({ drive, onApply, busy }) {
  const { eligibility, applied } = drive;
  const closed = drive.status !== 'open' || new Date(drive.deadline) < new Date();

  let action;
  if (applied) action = <button className="btn btn-success btn-sm" disabled>Applied</button>;
  else if (closed) action = <button className="btn btn-secondary btn-sm" disabled>Closed</button>;
  else if (!eligibility?.eligible) action = <button className="btn btn-outline-secondary btn-sm" disabled>Not eligible</button>;
  else action = <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => onApply(drive._id)}>Apply</button>;

  return (
    <div className="card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between">
          <h5 className="card-title mb-0">{drive.company}</h5>
          <span className={`badge text-bg-${STATUS_COLORS[drive.status]}`}>{drive.status}</span>
        </div>
        <div className="text-muted mb-2">{drive.title}{drive.location && ` · ${drive.location}`}</div>
        {drive.description && <p className="small">{drive.description}</p>}
        <ul className="list-unstyled small mb-2">
          <li>Package: {drive.package} LPA</li>
          <li>Min CGPA: {drive.minCgpa}</li>
          <li>Departments: {drive.allowedDepartments?.length ? drive.allowedDepartments.join(', ') : 'All'}</li>
          <li>Deadline: {new Date(drive.deadline).toLocaleDateString()}</li>
        </ul>
        {eligibility && !eligibility.eligible && (
          <div className="small text-danger mb-2">{eligibility.reasons.join('. ')}</div>
        )}
        {eligibility?.eligible && !applied && <div className="small text-success mb-2">You are eligible</div>}
        <div className="mt-auto">{action}</div>
      </div>
    </div>
  );
}
