import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/auth.js';

import AdminLayout from './components/AdminLayout.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';
import RequireTechnician from './components/RequireTechnician.jsx';
import RequireReporter from './components/RequireReporter.jsx';

import Login from './pages/Login.jsx';
import Users from './pages/Users.jsx';
import EditUser from './pages/EditUser.jsx';
import AddUser from './pages/AddUser.jsx';
import Buildings from './pages/Buildings.jsx';
import BuildingForm from './pages/BuildingForm.jsx';
import Reports from './pages/Reports.jsx';
import ReportDetail from './pages/ReportDetail.jsx';
import Statistics from './pages/Statistics.jsx';
import Technician from './pages/Technician.jsx';
import PendingReports from './pages/PendingReports.jsx';
import AssignedReports from './pages/AssignedReports.jsx';

import { ReporterProvider } from '../reporter/context/ReporterContext.jsx';
import ReporterLayout from '../reporter/components/ReporterLayout.jsx';
import NewReportHome from '../reporter/pages/NewReportHome.jsx';
import BuildingSelection from '../reporter/pages/BuildingSelection.jsx';
import NewReportForm from '../reporter/pages/NewReportForm.jsx';
import SubmitSuccess from '../reporter/pages/SubmitSuccess.jsx';
import ReportHistory from '../reporter/pages/ReportHistory.jsx';
import ReportDetails from '../reporter/pages/ReportDetails.jsx';
import RatingPage from '../reporter/pages/RatingPage.jsx';
import RatingSuccess from '../reporter/pages/RatingSuccess.jsx';

function RoleRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const homePath = {
    Administrator: '/users',
    Technician: '/Technician/PendingReports',
    Reporter: '/reporter/new',
  }[user.role];

  return <Navigate to={homePath || '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<Login initialRole="Administrator" />}
      />
      <Route
        path="/technician/login"
        element={<Login initialRole="Technician" />}
      />
      <Route
        path="/reporter/login"
        element={<Login initialRole="Reporter" />}
      />

      <Route
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route path="/users" element={<Users />} />
        <Route path="/users/new" element={<AddUser />} />
        <Route path="/users/:id/edit" element={<EditUser />} />
        <Route path="/buildings" element={<Buildings />} />
        <Route path="/buildings/new" element={<BuildingForm mode="add" />} />
        <Route
          path="/buildings/:id/edit"
          element={<BuildingForm mode="edit" />}
        />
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
        <Route
          path="/Technician/PendingReports"
          element={<PendingReports />}
        />
        <Route
          path="/Technician/AssignedReports"
          element={<AssignedReports />}
        />
      </Route>

      <Route
        path="/reporter"
        element={
          <RequireReporter>
            <ReporterProvider>
              <ReporterLayout />
            </ReporterProvider>
          </RequireReporter>
        }
      >
        <Route index element={<Navigate to="new" replace />} />
        <Route path="new" element={<NewReportHome />} />
        <Route path="new/buildings" element={<BuildingSelection />} />
        <Route
          path="new/buildings/:buildingId"
          element={<NewReportForm />}
        />
        <Route path="new/saved/:id" element={<SubmitSuccess />} />
        <Route path="history" element={<ReportHistory />} />
        <Route path="history/:id" element={<ReportDetails />} />
        <Route path="history/:id/rate" element={<RatingPage />} />
        <Route path="history/:id/rated" element={<RatingSuccess />} />
      </Route>

      <Route path="/" element={<RoleRedirect />} />
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  );
}