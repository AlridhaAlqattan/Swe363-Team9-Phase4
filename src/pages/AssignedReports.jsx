import ReportCard from "../components/ReportCard";
import Sidebar from "../components/Sidebar";
import "./Technician.css";
import { useRemoteData } from '../utils/useRemoteData.js';
import ReportLoadState from '../components/ReportLoadState.jsx';
import "./AssignedReports.css";
import * as api from '../api/index.js';

const loadAssignedReports = (signal) => api.getReports({ withPhotos: true, assignedToMe: true, signal });

// Reports assigned to the signed-in technician that still need work.
function AssignedReports() {
    const { data: reports, setData: setReports, loading, error, reload } = useRemoteData(loadAssignedReports);

    // Keep a report on screen after an action so its confirmation stays visible;
    // resolved ones drop off the next time the page loads.
    const active = (reports || []).filter((r) => r.status !== "Resolved" || r.justUpdated);

    const handleUpdated = updated => {
        setReports((list) => list.map((r) => (r.id === updated.id ? { ...updated, photo: r.photo, justUpdated: true } : r)));
    }
    return (
        <div id="TechContainer" >
            <p id="TechHeader">Technician Workspace</p>
            <Sidebar
                id="TechSideBar"
                role="Technician"
                elms={[
                    { name: "View pending reports", link: "/Technician/PendingReports" },
                    { name: "View assigned reports", link: "/Technician/AssignedReports" }
                ]} />
                <div id="assignedReportsContainer">
                <ReportLoadState loading={loading} error={error} reload={reload} label="Loading your reports…" />
                {!loading && !error && reports && !active.length && (
                    <p style={{fontWeight:"bold"}}>No reports are assigned to you right now. Check pending reports to accept one.</p>
                )}
                {!loading && !error && active.map((report) => (
                    <ReportCard key={report.id} report={report} onUpdated={handleUpdated} onRefresh={reload} />
                ))}
                </div>

        </div>
    )
}

export default AssignedReports;
