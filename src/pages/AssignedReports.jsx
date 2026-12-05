import ReportCard from "../components/ReportCard";
import Sidebar from "../components/Sidebar";
import "./Technician.css";
import { useEffect, useState } from 'react';
import { useEffect,useState } from 'react';
import "./AssignedReports.css";
import * as api from '../api/index.js';

// Reports assigned to the signed-in technician that still need work.
function AssignedReports() {
    const [reports, setReports] = useState(null);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        api.getReports({ withPhotos: true, assignedToMe: true })
            .then(setReports)
            .catch((err) => setLoadError(err.message));
    }, []);

    // Keep a report on screen after an action so its confirmation stays visible;
    // resolved ones drop off the next time the page loads.
    const active = (reports || []).filter((r) => r.status !== "Resolved" || r.justUpdated);

    const handleUpdated = updated => {
        setReports((list) => list.map((r) => (r.id === updated.id ? { ...updated, photo: r.photo, justUpdated: true } : r)));
    }
function AssignedReports() {
        const [reports,setReports] = useState([]);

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
        },[])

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
                {loadError && <p role="alert" style={{color:"#b83a35"}}>{loadError}</p>}
                {!reports && !loadError && <p>Loading your reports…</p>}
                {reports && !active.length && (
                    <p style={{fontWeight:"bold"}}>No reports are assigned to you right now. Check pending reports to accept one.</p>
                )}
                {active.map((report) => (
                    <ReportCard key={report.id} report={report} onUpdated={handleUpdated} />
                ))}
                </div>

        </div>
    )
}

export default AssignedReports;
