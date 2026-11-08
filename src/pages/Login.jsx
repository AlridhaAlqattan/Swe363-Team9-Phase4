import "./Login.css";
import img from '../assets/building.jpeg';
import { useState } from 'react';
import { Button } from 'react-bootstrap';

function Login() {

    const [accounts, setAccounts] = useState({
    "user1@example.com": {"password":"password123",role:"Admin"},
            "user2@example.com": {password:"password456",role:"Technician"},
            "user3@example.net": {password:"wrongpassword",role:"User"},

        

});

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [forgotPassword, setForgotPassword] = useState(false);

    function handleSubmit(event) {
        event.preventDefault();

        if (!email || !password) {
            setError("All fields are required.");
            return;
        }
        else if (!email.includes("@")) {
            setError("Please enter a valid email address.");
        }
        else if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        else if (!(email in accounts)) {
            setError("Email not found. Please check the email you entered.");
            return;
            }

        else if (email in accounts && accounts[email].password !== password) {
                setError("Password is incorrect.");
                return;
            }
        else {
            setEmail(event.target.email.value);
            setPassword(event.target.password.value);
            open(`/${accounts[email].role}`, "_self");
            setError("");
            return;
        }
    }

        function handleForgot(event) {
            event.preventDefault();

            if (!email) {
                setError("Email field is required.");
                return;
            }
            else if (!email.includes("@")) {
                setError("Please enter a valid email address.");
                return;
            }
            
            else if (!(email in accounts)) {
                setError("Email not found. Please check the email you entered.");
                return;
            }

            else if (email in accounts) {
                setError("");
                alert("A recovery email has been sent to your email address. Please check your inbox.");
                return;
            }

        }
        return (
            <>  <div id="loginHeader" >ACCESS / Secure Login</div>
                <div id="LoginContainer">
                    {!forgotPassword ? (
                        <div id="LoginBlock">
                            <span style={{ fontSize: "25px" }} >Welcome back</span>
                            <span style={{ opacity: "0.6" }}>Sign in to your account to access the system</span>

                            <form id="loginForm" onSubmit={handleSubmit} noValidate>

                                <div className="Field">
                                    <label htmlFor="email" >Work Email</label>
                                    <input id="email" type="email" name="email" onChange={(e) => setEmail(e.target.value)} /></div>
                                <div className="Field">
                                    <label htmlFor="password">Password</label>
                                    <input id="password" name="password" type="password" onChange={(e) => setPassword(e.target.value)} /></div>
                                <input id="signIn" type="submit" value="Sign in" />

                            </form>
                            <span style={{ color: "red" }}>{error} </span>
                            <Button onClick={() => setForgotPassword(true)} style={{ backgroundColor: "white", border: "white", color: "green", textAlign: "left", textDecoration: "none" }} >Forgot your password?</Button>
                        </div>
                    ) : (
                        <div id="LoginBlock">
                            <span style={{ fontSize: "25px" }}>Forgot your password ?</span>
                            <form id="forgotPasswordForm" onSubmit={handleForgot} noValidate>
                                <div className="Field">
                                    <label htmlFor="email" >Work Email</label>
                                    <input id="email" type="email" name="email" onChange={(e) => setEmail(e.target.value)} /></div>
                                <input id="signIn" type="submit" value="Send recovery email" />
                            </form>
                            <span style={{ color: "red" }}>{error} </span>
                            <Button onClick={() => setForgotPassword(false)} style={{backgroundColor: "white", border: "white", color: "green", textAlign: "left", textDecoration: "none" }} >← Back to login</Button>
                        </div>
                    )}




                    <div id="imgBlock">
                        <img id="sideImg" src={img} alt="Picture of a KFUPM building" />
                        <span style={{ color: "white", position: "absolute", zIndex: "4", fontWeight: "Bold", fontSize: "2vw", top: "7%", left: "2%" }}>Maintenance</span>
                        <span style={{ color: "white", position: "absolute", zIndex: "4", fontWeight: "Bold", fontSize: "1vw", bottom: "13%", left: "2%" }}>KFUPM - Buidling Maintenance</span>
                        <span style={{ color: "white", position: "absolute", zIndex: "4", fontWeight: "Bold", fontSize: "2vw", bottom: "7%", left: "2%" }}>Better buildings. Better Lives.</span>
                    </div>
                </div>
            </>

        );

    }

    export default Login;