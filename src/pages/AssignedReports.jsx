import ReportCard from "../components/ReportCard";
import Sidebar from "../components/Sidebar";
import "./Technician.css";
import { useEffect,useState } from 'react';
import "./AssignedReports.css";
import {useAuth} from '../context/auth.js';


function AssignedReports() {
        const [reports,setReports] = useState([]);

        const {user} = useAuth();
        const techId = user?.id;

        useEffect(() => {
            async function fetchReports() {
                try{
                    const response = await fetch(`http://localhost:5000/Technician/AssignedReports/${techId}`)
                    if (!response.ok) {
                        throw new Error("Failed to fetch reports")
                    }
                    const data = await response.json();
                    setReports(data);                
                }
                catch (error) {throw new Error("Failed to fetch reports")}
            }
            fetchReports();
        },[techId])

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
                    _id={report._id}
                    status={report.status}
                    title={report.title}
                    category={report.category}
                    reporterId={report.reporterId}
                    name={report.name}
                    priority={report.priority}
                    reporter={report.reporter}
                    email={report.email}
                    location={report.location}
                    evidence={report.evidence}
                    description={report.description}
                    technicianId={report.technicianId}
                    photo={report.photo}
                    photoName={report.photoName}
                    original={report.original}
                    activity={report.activity} />
                ))}
                </div>


        </div>
    )
}

export default AssignedReports;