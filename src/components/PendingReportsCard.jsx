import { Table, Form, Badge, Button, Card } from 'react-bootstrap';
import "./PendingReportsCard.css";
import { useEffect, useState } from 'react';
import { FaClock, FaCheck, FaCheckCircle, FaTools } from 'react-icons/fa';
import ReportCard from './ReportCard';
import { priorityBadge } from './priorityBadge.jsx';
import * as api from '../api/index.js';
import { Link } from 'react-router-dom';
import { FaClock, FaCheck, FaCheckCircle } from 'react-icons/fa';
import ReportCard from './ReportCard';
import {useAuth} from '../context/auth.js';

// All reports from the database. Technicians can open one and accept it.
function PendingReportsCard() {
    const [reports, setReports] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [reports, setReports] = useState([]);

    const [showReport, setShowReport] = useState(false);
    const [selectedReport, setSelectedReport] = useState(null);

    const [search, setSearch] = useState("");
    const [priority, setPriority] = useState("All");
    const [status, setStatus] = useState("New");

    useEffect(() => {
        api.getReports()
            .then(setReports)
            .catch((err) => setLoadError(err.message));
    }, []);

    const filteredReports = (reports || []).filter((report) => {
    const {user} = useAuth();
    const techId = user.id;

    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchReports() {
            try {
                const response = await fetch("http://localhost:5000/Technician/PendingReports");

                if (!response.ok) {
                    throw new Error("Failed to fetch reports");
                }

                const data = await response.json();
                setReports(data);
            }

            catch (err) { setError("Failed to fetch reports") }
        }

        fetchReports();
    }, [])

    const filteredReports = reports.filter((report) => {
        const searchMatch = report.title.toLowerCase().includes(search.toLowerCase()) || report.id.toLowerCase().includes(search.toLowerCase());
        const priorityMatch = priority === "All" || report.priority === priority;
        const statusMatch = status === "All" || report.status === status;

        return searchMatch && priorityMatch && statusMatch;
    });

    const statusBadge = status => {
        if (status === "New") { return <Badge bg="secondary"><FaClock /> New</Badge> }
        else if (status === "Assigned") { return <Badge bg="info"><FaCheck /> Assigned</Badge> }
        else if (status === "In progress") { return <Badge bg="primary"><FaTools /> In progress</Badge> }
        else if (status === "Resolved") { return <Badge bg="success"><FaCheckCircle /> Resolved</Badge> }
        return null;
    }

    const handleView = report => {
        setSelectedReport(report);
        setShowReport(true);
        // The list has no photos; load the full report for the detail view.
        api.getReport(report.id)
            .then((full) => setSelectedReport((current) => (current?.id === full.id ? full : current)))
            .catch(() => {});
    }
    const handleBack = () => {
        setShowReport(false);
        setSelectedReport(null);
    }
    const handleUpdated = updated => {
        setReports((list) => list.map((r) => (r.id === updated.id ? updated : r)));
    }
        if (status == "New") {return <Badge bg="secondary"><FaClock />New</Badge>}
        else if (status === "In progress") {return <Badge bg="warning">In Progress</Badge>}
        else if (status === "Assigned") { return <Badge bg="info" ><FaCheck />Assigned</Badge> }
    }


const handleView = report => {
    setSelectedReport(report);
    setShowReport(true);
}
const handleBack = () => {
    setShowReport(false);
    setSelectedReport(null);
}

return (
    <div id="pendingReportsContainer">

        <Card style={{width:"80%", borderRadius:"20px"}}>
            {(showReport) ? (
                <>
                <div style={{display:"flex",flexDirection:"column",alignItems:"baseline",justifyContent:"left"}}>
                <Button variant="link" style={{textDecoration:"none", color:"green",fontWeight:"bold",margin:"1rem"}} onClick={handleBack} >← Back</Button>
                </div>
                <ReportCard report={selectedReport} onUpdated={handleUpdated} />
                 </>
            ) : (
                <>

        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"1rem",gap:"1rem"}}>
            <Form.Control placeholder="Search by report name or ID" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
                <option value="All">All priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
                </Form.Select>
            <Form.Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
                <option value="All">All statuses</option>
                <option value="New">New (waiting for a technician)</option>
                <option value="Assigned">Assigned</option>
                <option value="In progress">In progress</option>
                <option value="Resolved">Resolved</option>
            </Form.Select>
            </div>
            {loadError && <div role="alert" style={{color:"#b83a35",padding:"0 1rem 1rem"}}>{loadError}</div>}
            <Table>

                <thead>
                    <tr>
                        <th>Report</th>
                        <th>Priority</th>
                        <th>Reporter</th>
                        <th>Building</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredReports.map((report) => (
                        <tr key={report.id}>
                            <td><span style={{opacity:0.6,fontStyle:"italic"}}>{report.id}</span><p>{report.title}</p></td>
                            <td>{priorityBadge(report.priority)}</td>
                            <td>{report.reporterName || "Removed user"}</td>
                            <td>{report.buildingName || "Removed building"}</td>
                            <td>{statusBadge(report.status)}</td>
                            <td>{<Button variant="link" style={{textDecoration:"none",color:"green",fontWeight:"bold"}}
                                onClick={() => handleView(report)}
                            >View →</Button>
                                }</td>
                        </tr>
                    ))}
                    {reports && !filteredReports.length && (
                        <tr><td colSpan={6} style={{textAlign:"center",opacity:0.7,padding:"2rem"}}>No reports match these filters.</td></tr>
                    )}
                </tbody>

            </Table>
            <div style={{fontWeight:"bold",padding:"0.5rem"}}>
                {reports ? `Showing ${filteredReports.length} of ${reports.length}` : (loadError ? "" : "Loading reports…")}
            </div>
                       </>)}
                        </Card>
        </div>
    )


        <Card style={{ width: "80%", borderRadius: "20px" }}>
            {(showReport) ? (
                <>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "baseline", justifyContent: "left" }}>
                        <Button variant="link" style={{ textDecoration: "none", color: "green", fontWeight: "bold", margin: "1rem" }} onClick={handleBack} >← Back</Button>
                    </div>
                    <ReportCard style={{ width: "100%" }}
                        {...selectedReport}
                    />
                </>
            ) : (
                <>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", gap: "1rem" }}>
                        <Form.Control placeholder="Search by report name of ID" value={search} onChange={(e) => setSearch(e.target.value)} />
                        <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)}>
                            <option value="All">All</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </Form.Select>
                        <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="All">All</option>
                            <option value="New">New</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In progress">In Progress</option>
                        </Form.Select>
                    </div>
                    <Table>

                        <thead>
                            <tr>
                                <th>Report</th>
                                <th>Priority</th>
                                <th>Reporter</th>
                                <th>Building</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredReports.map((report) => (
                                <tr>
                                    <td><span style={{ opacity: 0.6, fontStyle: "italic" }}>{report._id}</span><p>{report.title}</p></td>
                                    <td>{priorityBadge(report.priority)}</td>
                                    <td>{report.reporterId}</td>
                                    <td>{report.location}</td>
                                    <td>{statusBadge(report.status)}</td>
                                    <td>{<Button variant="link" style={{ textDecoration: "none", color: "green", fontWeight: "bold" }}
                                        onClick={() => handleView(report)}
                                    >View →</Button>
                                    }</td>
                                </tr>
                            ))}
                        </tbody>

                    </Table>
                    <div style={{ fontWeight: "bold", padding: "0.5rem" }}>Showing {filteredReports.length} of {reports.length} </div>
                </>)}
        </Card>
    </div>
)
}

export default PendingReportsCard;
