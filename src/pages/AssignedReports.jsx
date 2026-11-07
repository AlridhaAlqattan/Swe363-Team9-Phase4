import ReportCard from "../components/ReportCard";
import Sidebar from "../components/Sidebar";
import "./Technician.css";
import { useState } from 'react';
import "./AssignedReports.css";



function AssignedReports() {
        const [reports,setReports] = useState([
            {
                title: "Report 1, High Priority",
                name: "Report 1",
                priority: "High",
                reporter: "John Doe",
                email: "john.doe@example.com",
                location: "123 Main St, Anytown, USA",
                evidence: "/src/assets/brokenAC.jpg",
                description: "This is a description of the report.",
                activity: "Activity 1"
            },
            {
                title: "Report 2, Medium Priority",
                name: "Report 2",
                priority: "Medium",
                reporter: "Jane Smith",
                email: "jane.smith@example.com",
                location: "456 Oak Ave, Somewhere, USA",
                evidence: "/src/assets/brokenAC2.jpg",
                description: "This is a description of the second report.",
                activity: "Activity 2"
            }
        ]);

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
                <div id="assignedReportsContainer"                >
                {reports.map((report) => (
                    <ReportCard 
                    title={report.title}
                    name={report.name}
                    priority={report.priority}
                    reporter={report.reporter}
                    email={report.email}
                    location={report.location}
                    evidence={report.evidence}
                    description={report.description}
                    activity={report.activity} />
                ))}
                </div>


        </div>
    )
}

export default AssignedReports;