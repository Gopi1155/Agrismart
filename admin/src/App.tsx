import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import AdminNavbar from './components/AdminNavbar';
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import RequestConsole from './pages/RequestConsole';
import DistrictConfig from './pages/DistrictConfig';
import DistrictAdminsManagement from './pages/DistrictAdminsManagement';
import AuditLogs from './pages/AuditLogs';
import AdminLogin from './pages/AdminLogin';
import AdminRouteLanguageSync from './components/AdminRouteLanguageSync';

const ProtectedLayout: React.FC = () => {
  const token = localStorage.getItem('agrismart_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen admin-mesh-bg text-white font-['Plus_Jakarta_Sans',sans-serif]">
      <AdminNavbar />
      <main className="pb-12">
        <Outlet />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AdminRouteLanguageSync />
      <Routes>
        <Route path="/login" element={<AdminLogin />} />
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/district-admins" element={<DistrictAdminsManagement />} />
          <Route path="/requests" element={<RequestConsole />} />
          <Route path="/districts" element={<DistrictConfig />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
