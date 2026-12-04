import './ReportCard.css';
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
        if (props.status === "Assigned" && props.technicianId !== techId) {
            setAvailable(false);
            setAvailableMessage("Report is already assigned to a technician");
        }
        else if (props.status === "In progress"){
            setAvailable(false);
            setAvailableMessage("Report is already in progress");
        }

        else if (props.status === "Resolved"){
            setAvailable(false);
            setAvailableMessage("Report is already resolved");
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
        else if (priority == "Critical") { return <Badge bg="dark" >Critical</Badge> }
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
                        <div style={{ opacity: "0.7" }}>Reporter ID </div>
                        <span>{props.reporterId}</span>
                    
                        <div style={{ opacity: "0.7" }}>Location</div>
                        <span>{props.location}</span>

                        <div style={{ opacity: "0.7" }}>Category</div>
                        <span>{props.category}</span>

                        <div style={{ opacity: "0.7" }}>Evidence</div>
                        <span>{<img src={props.photo} alt={props.photoName} />}</span>

                        <div style={{ opacity: "0.7" }}>Description</div>
                        <span>{props.description}</span>


                        <div style={{ opacity: "0.7" }}>Original Priority</div>
                        <span>{props.original?.priority}</span>
                        <div style={{ opacity: "0.7" }}>Original Status</div>
                        <span>{props.original?.status}</span>
                        <div style={{ opacity: "0.7" }}>Activity</div>
                        <span>{Array.isArray(props.activity) && 
                            props.activity.map((item,index) => 
                            <p key={index}>{item.at}: {item.text}</p>)}</span>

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
                ) 
                : (
                    (choice ==="Accept") ? (<p className="choiceMade">Report accepted successfully</p>):
                    (<p className="choiceMade">Report rejected successfully</p>)
                ) 
                }

            </Card>
        </div>


    )

}

export default ReportCard;