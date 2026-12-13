import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Drives from './pages/Drives';
import MyApplications from './pages/MyApplications';
import AdminDashboard from './pages/AdminDashboard';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={!user ? '/login' : user.role === 'admin' ? '/admin' : '/drives'} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/drives" element={<ProtectedRoute role="student"><Drives /></ProtectedRoute>} />
        <Route path="/applications" element={<ProtectedRoute role="student"><MyApplications /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute role="student"><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<p className="text-center mt-5">Page not found</p>} />
      </Routes>
    </>
  );
}
