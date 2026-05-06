import { Container, Row, Col, Offcanvas, Navbar, Button, Card } from 'react-bootstrap';
import Bar from '../components/sidebar';
import DateTime from '../components/day';
import axios from 'axios';
import { useState, useEffect } from 'react';

const api = axios.create ({
    baseURL : "http://localhost:1337/parse",
    headers : {
        'X-Parse-Application-Id': "todo-list",
        'Content-Type': 'application/json',
    },
});

const cloud = async (name: string, params = {}) => {
    const token = localStorage.getItem('sessionToken');
    const res = await api.post(`/functions/${name}`, params, {
      headers: { 'X-Parse-Session-Token': token || '' },
    });
    return res.data.result;
};

type TeamInvitation = {
    objectId: string;
    teamId: string;
    teamName: string;
    invitedByUsername: string;
    status: string;
}

const invitations = () => {

    const [teamInvitation, setTeamInvitation] = useState<TeamInvitation[]>([]);

    const [error, setError] = useState<string | null>(null);

    const load = async () => {
        try {
            const myInvitations= await cloud('getMyInvitations');
            setTeamInvitation(myInvitations);
        } catch{
            setError('erreur lors du chargement des teams');
        }
    }

    useEffect(() => {
        load();
    }, [])

    const handleReponse = async (invitationId: string, accepter:boolean) => {
        try{
            await cloud('reponseInvitation', {
                invitationId,
                accepter,
            })
            setTeamInvitation(prev =>prev.filter(i => i.objectId !== invitationId));
            if(accepter) {
                const myTeams = await cloud('getMyTeams');
            }
        }catch{
            setError('Erreur survenue lors de l\'envoie de votre réponse');
        }
    }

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
                    <Row xs={1} md={2} lg={3}>
                        {teamInvitation.map(inv => (
                            <Col>
                                <Card className='m-2 p-3'>
                                    <Card.Body>
                                        <Card.Title>{inv.teamName}</Card.Title>
                                        <p>Invité par: <strong>{inv.invitedByUsername}</strong></p>
                                    </Card.Body>
                                    <div className='d-flex flex-row justify-content-around'>
                                        <Button onClick={() => handleReponse(inv.objectId, true)}>Accepter</Button>
                                        <Button onClick={() => handleReponse(inv.objectId, false)}>Refuser</Button>
                                    </div>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Col>
            </Row>
        </div>
    );
};

export default invitations;