import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';
import Login from './pages/Login.jsx';
import Users from './pages/Users.jsx';
import EditUser from './pages/EditUser.jsx';
import Buildings from './pages/Buildings.jsx';
import BuildingForm from './pages/BuildingForm.jsx';
import Reports from './pages/Reports.jsx';
import ReportDetail from './pages/ReportDetail.jsx';
import Statistics from './pages/Statistics.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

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

      <Route path="/" element={<Navigate to="/users" replace />} />
      <Route path="*" element={<Navigate to="/users" replace />} />
    </Routes>
  );
}
