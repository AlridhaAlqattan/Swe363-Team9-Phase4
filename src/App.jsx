import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/auth.js';
import AdminLayout from './components/AdminLayout.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';
import RequireTechnician from './components/RequireTechnician.jsx';
import Login from './pages/Login.jsx';
import Users from './pages/Users.jsx';
import EditUser from './pages/EditUser.jsx';
import Buildings from './pages/Buildings.jsx';
import BuildingForm from './pages/BuildingForm.jsx';
import Reports from './pages/Reports.jsx';
import ReportDetail from './pages/ReportDetail.jsx';
import Statistics from './pages/Statistics.jsx';
import Technician from './pages/Technician.jsx';
import PendingReports from './pages/PendingReports.jsx';
import AssignedReports from './pages/AssignedReports.jsx';

function RoleRedirect() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <Navigate
      to={user.role === 'Technician' ? '/Technician/PendingReports' : '/users'}
      replace
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login accessRole="Administrator" />} />
      <Route path="/technician/login" element={<Login accessRole="Technician" />} />

      <Route
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route path="/users" element={<Users />} />
        <Route path="/users/:id/edit" element={<EditUser />} />
        <Route path="/buildings" element={<Buildings />} />
        <Route path="/buildings/new" element={<BuildingForm mode="add" />} />
        <Route path="/buildings/:id/edit" element={<BuildingForm mode="edit" />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/:id" element={<ReportDetail />} />
        <Route path="/statistics" element={<Statistics />} />
      </Route>

      <Route
        element={
          <RequireTechnician>
            <AdminLayout />
          </RequireTechnician>
        }
      >
        <Route path="/Technician" element={<Technician />} />
        <Route path="/Technician/PendingReports" element={<PendingReports />} />
        <Route path="/Technician/AssignedReports" element={<AssignedReports />} />
      </Route>

      <Route path="/" element={<RoleRedirect />} />
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  );
}
