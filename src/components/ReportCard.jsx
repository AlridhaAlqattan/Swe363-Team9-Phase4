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
function ReportCard({ report, onUpdated }) {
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
                {(!choice) ? (<>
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
                            <span>{report.photo ? <img src={report.photo} alt={`Evidence for ${report.title}`} /> : (report.hasPhoto ? "Loading photo…" : "No photo attached")}</span>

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
                                    onClick={() => run(() => api.setReportStatus(report.id, "In progress"), "Work started. The reporter has been notified.")}>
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
                        {error && <span style={{ color: "#b83a35", width: "100%", textAlign: "center" }} role="alert">{error}</span>}
                    </Card.Footer>
import { Table, Form, Badge, Button, Card } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import {useAuth} from '../context/auth.js';

function ReportCard(props) {
    const [choice,setChoice] = useState("");
    const [available, setAvailable] = useState(true);
    const [availableMessage, setAvailableMessage] = useState("");

    const {user} = useAuth();
    const techId = user?.id;

    useEffect(() => {
        if (props.status === "Assigned"){
            setAvailable(false);
            setAvailableMessage("Report is already assigned to a technician");
        }
        else if (props.status === "In progress"){
            setAvailable(false);
            setAvailableMessage("Report is already in progress");
        }

        else {
            setAvailable(true);
            setAvailableMessage("");
        }

    }, [props.status])



    const priorityBadge = priority => {
        if (priority == "High") { return <Badge bg="danger" >High</Badge> }
        else if (priority == "Medium") { return <Badge bg="warning">Medium</Badge> }
        else if (priority == "Low") { return <Badge bg="success" >Low</Badge> }
    }

    const handleChoice= async event => {
        setChoice(event.target.value);

        
                try{
                    const response = await fetch(`http://localhost:5000/Technician/${techId}/Report/${props._id}/${event.target.value}`, {
                        method: "PUT"
                    })
                    if (!response.ok) {
                        throw new Error("Failed to send choice")

                    }
                } catch (error) {throw new Error("Failed to send choice")}
            }
    

    return (
        <div id="ReportCardContainer">
            <Card style= {{width: "100%",borderRadius:"15px"}}>
               {(!choice) ? (<>
                <Card.Header>{props._id} - {props.title}</Card.Header>
                <Card.Body>
                    <Table>
                        <div>{priorityBadge(props.priority)}</div>
                        <div style={{ opacity: "0.7" }}>Reporter</div>
                        <span>{props.reporter}</span>
                        <div style={{ opacity: "0.7" }}>Contact Email</div>
                        <span>{props.email}</span>
                        <div style={{ opacity: "0.7" }}>Location</div>
                        <span>{props.location}</span>

                        <div style={{ opacity: "0.7" }}>Evidence</div>
                        <span>{<img src={props.evidence} alt="Evidence" />}</span>

                        <div style={{ opacity: "0.7" }}>Description</div>
                        <span>{props.description}</span>

                        <div style={{ opacity: "0.7" }}>Activity</div>
                        <span>{props.activity}</span>

                    </Table>
                </Card.Body>
                <Card.Footer style={{display:"flex",justifyContent:"center",gap:"1rem",alignItems:"center"}}>
                    {(available) ? (<>
                    <Button variant="success" value="Accept" onClick={(e) => handleChoice(e)}>Accept</Button>
                    
                    <Button variant="danger" value="Reject" onClick={(e) => handleChoice(e)}>Reject</Button>
                    </>) : (
                        <span>{availableMessage}</span>
                    )}
                </Card.Footer>
                </>
                ) : (
                    <p className="choiceMade">{report.id}: {choice}</p>
                )}
            </Card>
        </div>
    )
}

export default ReportCard;
