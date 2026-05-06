import "../styles/style.css"
import DateTime from "../components/day";
import {Container,Row, Col, Navbar, Offcanvas} from "react-bootstrap";
import Bar from "../components/sidebar";
import Todolist from "../components/todolist";
import { useState } from "react";

type User = {
    objectId: string;
    username: string;
    lastname: string;
    email: string;
    sessionToken: string;
}

const home = () => {

    const [user, setUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    return (
        <div id="Home">
            <Container fluid className="shadow-sm p-3 bg-light">
                <Row className="d-flex justify-content-around align-items-center d-lg-flex justify-content-lg-between">
                    <Col className="d-lg-none">
                        <Navbar key="lg" expand="lg" className="bg-body-tertiary mb-3">
                        <Container>
                            <Navbar.Toggle aria-controls="offcanvas-md"/>
                            <Navbar.Offcanvas style={{backgroundColor:"#8E6BFF"}}>
                                <Offcanvas.Header>
                                    <Offcanvas.Body>
                                        <Bar />
                                    </Offcanvas.Body>
                            </Offcanvas.Header>
                            </Navbar.Offcanvas>
                        </Container>
                        </Navbar>
                    </Col>
                    <Col>
                        <h1> <span style={{color:"#8E6BFF"}}>TODO</span><span>LIST</span></h1>      
                    </Col>
                    <Col >
                        <DateTime />
                    </Col>
                </Row>
            </Container>

            <Row className="mt-4">
                <Col md={2} className="d-none d-lg-block">
                    <Bar/>
                </Col>
                <Col>
                    <Container className="flex-column">
                        <div>
                            <h2>Welcome Back,{user?.username}</h2>
                        </div>
                        <Row className="border border-secondary p-2">
                            <Col>
                                <Todolist />
                            </Col>
                        </Row>                     
                    </Container>
                </Col>
            </Row>
        </div>
    );
};

export default home;
