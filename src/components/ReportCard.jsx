import './ReportCard.css';
import { Badge, Button, Card } from 'react-bootstrap';
import { useState } from 'react';
import * as api from '../api/index.js';
import { useAuth } from '../context/auth.js';
import { formatShortDateTime } from '../utils/format.js';
import { priorityBadge } from './priorityBadge.jsx';

// Shows one report from the database and the actions the signed-in technician can take:
//   New + unassigned  → Accept / Reject
//   Assigned to me    → Start work (Assigned only) / Mark as resolved
// `onUpdated(report)` is called with the saved report after an action.
function ReportCard({ report, onUpdated, onRefresh }) {
    const { user } = useAuth();
    const [choice, setChoice] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const mine = report.technicianId && report.technicianId === user?.id;
    const canAccept = report.status === "New" && !report.technicianId;

    let unavailableMessage = "";
    if (report.status === "Resolved") unavailableMessage = report.rating
        ? `Report has been resolved and rated ${report.rating.score}/10 by the reporter`
        : "Report has already been resolved";
    else if (report.technicianId && !mine) unavailableMessage = "Report is already assigned to a technician";

    async function run(action, doneMessage) {
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            const updated = await action();
            setChoice(doneMessage);
            onUpdated?.(updated);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    const location = [report.buildingName || "Removed building", report.buildingNumber, report.location].filter(Boolean).join(" · ");

    return (
        <div id="ReportCardContainer">
            <Card style={{ width: "100%", borderRadius: "15px" }}>
                {choice && <p className="choiceMade" role="status">{report.id}: {choice}</p>}
                <>
                    <Card.Header>{report.id} - {report.title}</Card.Header>
                    <Card.Body>
                        <div className="table">
                            <div>{priorityBadge(report.priority)} <Badge bg="secondary">{report.status}</Badge></div>
                            <div style={{ opacity: "0.7" }}>Reporter</div>
                            <span>{report.reporterName || "Removed user"}</span>
                            <div style={{ opacity: "0.7" }}>Contact Email</div>
                            <span>{report.reporterEmail || "—"}</span>
                            <div style={{ opacity: "0.7" }}>Location</div>
                            <span>{location}</span>
                            <div style={{ opacity: "0.7" }}>Category</div>
                            <span>{report.category}</span>

                            <div style={{ opacity: "0.7" }}>Evidence</div>
                            <span>{report.photo ? <img src={report.photo} alt={`Evidence for ${report.title}`} /> : (report.hasPhoto ? "Photo unavailable" : "No photo attached")}</span>

                            <div style={{ opacity: "0.7" }}>Description</div>
                            <span>{report.description || "—"}</span>

                            <div style={{ opacity: "0.7" }}>Activity</div>
                            <span>
                                {(report.activity || []).map((a, i) => (
                                    <div key={i}>{formatShortDateTime(a.at)} · {a.text}</div>
                                ))}
                            </span>
                        </div>
                    </Card.Body>
                    <Card.Footer style={{ display: "flex", justifyContent: "center", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                        {canAccept ? (<>
                            <Button variant="success" disabled={busy}
                                onClick={() => run(() => api.acceptReport(report.id), "Report accepted successfully. You can find it under assigned reports.")}>
                                Accept
                            </Button>
                            <Button variant="danger" disabled={busy}
                                onClick={() => run(() => api.declineReport(report.id), "Report rejected successfully")}>
                                Reject
                            </Button>
                        </>) : mine && report.status !== "Resolved" ? (<>
                            {report.status === "Assigned" && (
                                <Button variant="primary" disabled={busy}
                                    onClick={() => run(() => api.setReportStatus(report.id, "In progress"), "Work started successfully.")}>
                                    Start work
                                </Button>
                            )}
                            <Button variant="success" disabled={busy}
                                onClick={() => run(() => api.setReportStatus(report.id, "Resolved"), "Report marked as resolved. The reporter can now rate the repair.")}>
                                Mark as resolved
                            </Button>
                        </>) : (
                            <span>{unavailableMessage}</span>
                        )}
                        {busy && <span role="status">Saving changes…</span>}
                        {error && <span style={{ color: "#b83a35", width: "100%", textAlign: "center" }} role="alert">{error}{onRefresh && <Button variant="link" disabled={busy} onClick={onRefresh}>Refresh report</Button>}</span>}
                    </Card.Footer>
                </>
            </Card>
        </div>
    )
}

export default ReportCard;
