import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom'
import { ReporterProvider } from './context/ReporterContext.jsx'
import ReporterLayout from './components/ReporterLayout.jsx'
import NewReportHome from './pages/NewReportHome.jsx'
import BuildingSelection from './pages/BuildingSelection.jsx'
import NewReportForm from './pages/NewReportForm.jsx'
import SubmitSuccess from './pages/SubmitSuccess.jsx'
import ReportHistory from './pages/ReportHistory.jsx'
import ReportDetails from './pages/ReportDetails.jsx'
import RatingPage from './pages/RatingPage.jsx'
import RatingSuccess from './pages/RatingSuccess.jsx'

function SignOut() {
  return <div className="success-layout"><div className="success-card"><h1>Reporter demo closed</h1><p>You have left the reporter workspace. Authentication will be connected by the teammate responsible for the Login page.</p></div><div className="success-actions"><Link to="/reporter/new" className="btn btn-primary btn-large">Return to reporter demo</Link></div></div>
}

function NotFound() {
  return <div className="page-width page-top"><div className="page-heading"><h1>Page not found</h1><p>This page doesn't exist in the reporter workspace.</p><Link to="/reporter/new" className="btn btn-primary">Go to New Report</Link></div></div>
}

export default function App() {
  return <BrowserRouter><ReporterProvider><Routes>
    <Route path="/" element={<Navigate replace to="/reporter/new" />} />
    <Route path="/reporter" element={<ReporterLayout />}>
      <Route index element={<Navigate replace to="new" />} />
      <Route path="new" element={<NewReportHome />} />
      <Route path="new/buildings" element={<BuildingSelection />} />
      <Route path="new/buildings/:buildingId" element={<NewReportForm />} />
      <Route path="new/saved/:id" element={<SubmitSuccess />} />
      <Route path="history" element={<ReportHistory />} />
      <Route path="history/:id" element={<ReportDetails />} />
      <Route path="history/:id/rate" element={<RatingPage />} />
      <Route path="history/:id/rated" element={<RatingSuccess />} />
      <Route path="sign-out" element={<SignOut />} />
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route path="*" element={<Navigate replace to="/reporter/new" />} />
  </Routes></ReporterProvider></BrowserRouter>
}
