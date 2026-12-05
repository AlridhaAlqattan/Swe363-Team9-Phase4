import { Table, Form, Badge, Button, Card } from 'react-bootstrap';
import "./PendingReportsCard.css";
import { useCallback, useState } from 'react';
import { useRemoteData } from '../utils/useRemoteData.js';
import ReportLoadState from './ReportLoadState.jsx';
import { FaClock, FaCheck, FaCheckCircle, FaTools } from 'react-icons/fa';
import ReportCard from './ReportCard';
import { priorityBadge } from './priorityBadge.jsx';
import * as api from '../api/index.js';

const loadReports = (signal) => api.getReports({ signal });

// All reports from the database. Technicians can open one and accept it.
function PendingReportsCard() {
    const { data: reports, setData: setReports, loading, error, reload } = useRemoteData(loadReports);

    const [showReport, setShowReport] = useState(false);
    const [selectedReport, setSelectedReport] = useState(null);

    const [search, setSearch] = useState("");
    const [priority, setPriority] = useState("All");
    const [status, setStatus] = useState("New");

    const filteredReports = (reports || []).filter((report) => {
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
    }
    const handleBack = () => {
        setShowReport(false);
        setSelectedReport(null);
    }
    const handleUpdated = updated => {
        setReports((list) => list.map((r) => (r.id === updated.id ? updated : r)));
    }
       
return (
    <div id="pendingReportsContainer">

        <Card style={{width:"80%", borderRadius:"20px"}}>
            {(showReport) ? (
                <>
                <div style={{display:"flex",flexDirection:"column",alignItems:"baseline",justifyContent:"left"}}>
                <Button variant="link" style={{textDecoration:"none", color:"green",fontWeight:"bold",margin:"1rem"}} onClick={handleBack} >← Back</Button>
                </div>
                <ReportDetails key={selectedReport.id} id={selectedReport.id} onUpdated={handleUpdated} />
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
            <ReportLoadState loading={loading} error={error} reload={reload} />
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
                    {!loading && !error && filteredReports.map((report) => (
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
                    {!loading && !error && reports && !filteredReports.length && (
                        <tr><td colSpan={6} style={{textAlign:"center",opacity:0.7,padding:"2rem"}}>No reports match these filters.</td></tr>
                    )}
                </tbody>

            </Table>
            <div style={{fontWeight:"bold",padding:"0.5rem"}}>
                {!loading && !error && reports ? `Showing ${filteredReports.length} of ${reports.length}` : ""}
            </div>
                       </>)}
                        </Card>
        </div>
    )

}

function ReportDetails({ id, onUpdated }) {
    const load = useCallback((signal) => api.getReport(id, { signal }), [id]);
    const { data, setData, loading, error, reload } = useRemoteData(load);
    return <>
        <ReportLoadState loading={loading} error={error} reload={reload} label="Loading report details…" />
        {!loading && !error && data && <ReportCard report={data} onRefresh={reload} onUpdated={(updated) => {
            setData((current) => ({ ...updated, photo: current.photo }));
            onUpdated(updated);
        }} />}
    </>;
}

export default PendingReportsCard;
