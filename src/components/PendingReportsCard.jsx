import { Table, Form, Badge, Button, Card } from 'react-bootstrap';
import "./PendingReportsCard.css";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaClock, FaCheck, FaCheckCircle } from 'react-icons/fa';
import ReportCard from './ReportCard';
import { useAuth } from '../context/auth.js';



function PendingReportsCard() {
    const [reports, setReports] = useState([]);

    const [showReport, setShowReport] = useState(false);
    const [selectedReport, setSelectedReport] = useState(null);


    const [search, setSearch] = useState("");
    const [priority, setPriority] = useState("All");
    const [status, setStatus] = useState("All");

    const { user } = useAuth();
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

    const priorityBadge = priority => {
        if (priority == "High") { return <Badge bg="danger" >High</Badge> }
        else if (priority == "Medium") { return <Badge bg="warning">Medium</Badge> }
        else if (priority == "Low") { return <Badge bg="success" >Low</Badge> }
        else if (priority == "Critical") { return <Badge bg="dark" >Critical</Badge> }
    }


    const statusBadge = status => {
        if (status == "New") { return <Badge bg="secondary"><FaClock />New</Badge> }
        else if (status === "In progress") { return <Badge bg="warning">In Progress</Badge> }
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
                                <option value="Critical">Critical</option>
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