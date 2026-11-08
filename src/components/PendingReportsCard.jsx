import { Table, Form, Badge, Button, Card } from 'react-bootstrap';
import "./PendingReportsCard.css";
import { useState } from 'react';
import {Link} from 'react-router-dom';
import {FaClock,FaCheck, FaCheckCircle} from 'react-icons/fa';
import ReportCard from './ReportCard';



function PendingReportsCard() {
    const [reports, setReports] = useState([
        { id: "1",title: "Report 1", name: "Report1", priority: "High", reporter: "Person1", location: "101", status: "Pending",
             view: "View",evidence: "/src/assets/brokenAC.jpg", description: "This is a description of the report.", activity: "12:00 PM, 2023/10/01" },
        { id: "2", name: "Report2", priority: "Medium", reporter: "Person2", location: "102", status: "Resolved", view: "View" },
        { id: "3", name: "Report3", priority: "Low", reporter: "Person3", location: "103", status: "Pending", view: "View" },
        { id: "4", name: "Report4", priority: "High", reporter: "Person4", location: "104", status: "Resolved", view: "View" },
        { id: "5", name: "Report5", priority: "Medium", reporter: "Person5", location: "105", status: "Pending", view: "View" },
        { id: "6", name: "Report6", priority: "Low", reporter: "Person6", location: "106", status: "Resolved", view: "View" },
        { id: "7", name: "Report7", priority: "High", reporter: "Person7", location: "107", status: "Pending", view:"View" },
        { id: "8", name: "Report8", priority: "Medium", reporter: "Person8", location: "108", status: "Assigned", view:"View", Evidence: "/assets/brokenAC.jpg" }
    ]);

    const [showReport, setShowReport] = useState(false);
    const [selectedReport, setSelectedReport] = useState(null);


    const [search, setSearch] = useState("");
    const [priority, setPriority] = useState("All");
    const [status, setStatus] = useState("All");

    const filteredReports = reports.filter((report) => {
        const searchMatch = report.name.toLowerCase().includes(search.toLowerCase()) || report.id.toLowerCase().includes(search.toLowerCase());
        const priorityMatch = priority === "All" || report.priority === priority;
        const statusMatch = status === "All" || report.status === status;

        return searchMatch && priorityMatch && statusMatch;
    });

    const priorityBadge = priority => {
        if (priority == "High") { return <Badge bg="danger" >High</Badge> }
        else if (priority == "Medium") { return <Badge bg="warning">Medium</Badge> }
        else if (priority == "Low") { return <Badge bg="success" >Low</Badge> }
    }


    const statusBadge = status => {
        if (status == "Pending") { return <Badge bg="secondary" ><FaClock /> Pending</Badge> }
        else if (status == "Assigned") { return <Badge bg="info"><FaCheck /> Assigned</Badge> }
        else if (status == "Resolved") { return <Badge bg="success" ><FaCheckCircle /> Resolved</Badge> }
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
                <ReportCard style={{width:"100%"}}
                {...selectedReport}
                 />
                 </>
            ) : (
                <>
            
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"1rem",gap:"1rem"}}>
            <Form.Control placeholder="Search by report name of ID" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="All">All</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
                </Form.Select>
            <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Assigned">Assigned</option>
                <option value="Resolved">Resolved</option>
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
                            <td><span style={{opacity:0.6,fontStyle:"italic"}}>{report.id}</span><p>{report.name}</p></td>
                            <td>{priorityBadge(report.priority)}</td>
                            <td>{report.reporter}</td>
                            <td>{report.location}</td>
                            <td>{statusBadge(report.status)}</td>
                            <td>{<Button variant="link" style={{textDecoration:"none",color:"green",fontWeight:"bold"}}
                                onClick={() => handleView(report)} 
                            >View →</Button>
                                }</td>
                        </tr>
                    ))}
                </tbody>
                
            </Table>
            <div style={{fontWeight:"bold",padding:"0.5rem"}}>Showing {filteredReports.length} of {reports.length} </div>
                       </>)}
                        </Card>
        </div>
    )
}

export default PendingReportsCard;