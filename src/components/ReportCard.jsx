import './ReportCard.css';
import { Table, Form, Badge, Button, Card } from 'react-bootstrap';
import { useState, useEffect } from 'react';

function ReportCard(props) {
    const [choice,setChoice] = useState("");
    const [available, setAvailable] = useState(true);
    const [availableMessage, setAvailableMessage] = useState("");

    useEffect(() => {
        if (props.status === "Assigned"){
            setAvailable(false);
            setAvailableMessage("Report is already assigned to a technician");
        }

        else if (props.status === "Resolved") {
            setAvailable(false);
            setAvailableMessage("Report has already been resolved");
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

    const handleChoice= event => {
        setChoice(event.target.value);
    }

    return (
        <div id="ReportCardContainer">
            <Card style= {{width: "100%",borderRadius:"15px"}}>
               {(!choice) ? (<>
                <Card.Header>{props.id} - {props.title}</Card.Header>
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