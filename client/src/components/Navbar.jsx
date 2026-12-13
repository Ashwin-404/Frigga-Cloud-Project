import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const link = ({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`;

  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">PlacementHub</Link>
        <div className="navbar-nav me-auto">
          {user?.role === 'student' && (
            <>
              <NavLink className={link} to="/drives">Drives</NavLink>
              <NavLink className={link} to="/applications">My applications</NavLink>
              <NavLink className={link} to="/profile">Profile</NavLink>
            </>
          )}
          {user?.role === 'admin' && <NavLink className={link} to="/admin">Dashboard</NavLink>}
        </div>
        {user ? (
          <div className="d-flex align-items-center gap-3 text-light">
            <small>{user.name} ({user.role})</small>
            <button className="btn btn-outline-light btn-sm" onClick={() => { logout(); nav('/login'); }}>Log out</button>
          </div>
        ) : (
          <div className="navbar-nav">
            <NavLink className={link} to="/login">Log in</NavLink>
            <NavLink className={link} to="/register">Register</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
