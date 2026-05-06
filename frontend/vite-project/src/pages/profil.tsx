import { Container, Row, Col, Offcanvas, Navbar, Form, Button } from 'react-bootstrap';
import Bar from '../components/sidebar';
import DateTime from '../components/day';
import { useState } from 'react';

type User = {
    objectId: string;
    username: string;
    lastname: string;
    email: string;
    sessionToken: string;
}

const profil = () => {

    const [user, setUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });
    
    return (
        <div>
            <Container fluid className="shadow-sm p-3 bg-light ">
                <Row className="d-flex justify-content-around align-items-center">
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

            <Row className='mt-4'>
                <Col md={2} className="d-none d-lg-block">
                    <Bar/>
                </Col>
                <Col className="profil border border-secondary rounded p-5">
                    <h3 className='m-2'><i>Account information</i></h3>
                    <hr/>
                    <div className='m-5'>
                        <h6>{user?.lastname} {user?.username}</h6>
                        <small>{user?.email}</small>
                    </div>
                    <Container className="profil border border-dark rounded-2 p-4">
                        <Form>
                            <Form.Group className="mb-3" >
                                <Form.Label>Lastname</Form.Label>
                                <Form.Control type="text" readOnly placeholder={user?.lastname} />
                            </Form.Group>
                            <Form.Group className="mb-3" >
                                <Form.Label>Username</Form.Label>
                                <Form.Control type="text" readOnly placeholder={user?.username} />
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="exampleForm.ControlInput1">
                                <Form.Label>Email address</Form.Label>
                                <Form.Control type="email" readOnly placeholder={user?.email} />
                            </Form.Group>
                            {/* <Form.Group className="mb-3" controlId="exampleForm.ControlTextarea1">
                                <Form.Label>Example textarea</Form.Label>
                                <Form.Control as="textarea" rows={3} />
                            </Form.Group> */}
                            <Button className="m-3" type='submit'>Update info</Button>
                            <Button variant='primary' type='submit'>Change password</Button>
                        </Form>
                    </Container>
                </Col>
            </Row>
        </div>
    );
};

export default profil;