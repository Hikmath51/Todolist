import { Container, Row, Col, Offcanvas, Navbar, Form, Button, Card, Dropdown, DropdownButton, Modal, FloatingLabel, Alert, Badge } from 'react-bootstrap';
import Bar from '../components/sidebar';
import { Plus } from 'lucide-react';
import DateTime from '../components/day';
import { useState, useEffect } from 'react';
import axios from 'axios';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { DateRange, type Range } from 'react-date-range';
import { fr } from "date-fns/locale";
import { format, isAfter } from "date-fns";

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
      headers: { 
        'X-Parse-Session-Token': token || '' ,
        'Content-Type': 'application/json',
    },
    });
    return res.data.result;
};

type Team = {
    objectId: string;
    name: string;
    description: string;
    ownerId: string;
    memberIds: string[];
}

type TeamTask = {
    objectId: string;
    title: string;
    description?: string;
    priority: 'low' | 'moderate' | 'extreme';
    statut: 'to do' | 'in progress' | 'finished';
    completed: boolean;
    assignedTo?: string;
    createdBy: string;
    dateDebut?: string;
    dateFin?: string;
};

type Members = {
    objectId: string;
    username: string;
    lastname: string;
}

const team = () => {

    const [showModal, setShowModal] = useState(false);
    const openModal = () => setShowModal(true);
    const closeModal = () => {
        setShowModal(false);
    }

    const [showInvite, setShowInvite] = useState(false);

    const openInviteModal = (team: Team) => {
        setSelectedTeam(team);
        setShowInvite(true);
    }

    const [showTask, setShowTask] = useState(false);

    const openTaskModal = (team: Team) => {
        setSelectedTeam(team);
        setShowTask(true);
    }

    const [fullscreen, setFullscreen] = useState(true);
    const [showAllTask, setShowAllTask] = useState(false);

    const handleShow =  (breakpoint: boolean | ((prevState: boolean) => boolean)) =>{
        setFullscreen(breakpoint);
        setShowAllTask(true);
    }

    const [validated, setValidated] = useState(false);

    const [teams, setTeams] = useState<Team[]>([]);
    const [teamTask, setTeamTask] = useState<TeamTask[]>([]);
    const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
    const [teamMember, setTeamMember] = useState<Members[]>([]);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [inviteEmail, setInviteEmail] = useState('');
    const [taskTitle, setTaskTitle] = useState('');
    const [taskDescription, setTaskDescription] = useState('');
    const [taskPriority, setTaskPriority] = useState<'low' | 'moderate' | 'extreme'>('low');
    const [taskStatut, setTaskStatut] = useState<'to do' | 'in progress' | 'finished'>('to do');
    const [taskAssignedTo, setTaskAssignedTo] = useState('');
    const [soumettre, setSoumettre] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const [periode, setPeriode] = useState<Range[]>([
        {
          startDate: new Date(),
          endDate: new Date(),
          key: 'selection'
        }
    ]); 

    const load = async () => {
        try {
            const myTeams= await cloud('getMyTeams');
            setTeams(myTeams);
            
        } catch{
            setError('erreur lors du chargement des teams');
        }
    }

    useEffect(() => {
        load();
    }, []);

    const selectTeam = async (team: Team) =>{
        setSelectedTeam(team);
        try {
            const tasks = await cloud('getTeamTasks', { teamId: team.objectId });
            const members = await cloud('getTeamMembers', {teamId: team.objectId});
            setTeamTask(tasks);
            setTeamMember(members);
        } catch{
            setError('Erreur lors du chargement des taches de la team');
        }
    }

    const handleAddTeam = async () => {
        setSoumettre(true);
        setValidated(true);
        try{
            await cloud('createTeam', {
                name, description
            });
            const myTeams = cloud('getMyTeams');
            setTeams(await myTeams);
            setShowModal(false);
            setName('');
            setDescription('');
        } catch(err: any) {
            setError(err.response?.data?.error || 'Erreur lors de la création de la team');
        }
    }

    const handleInvite = async () => {
        setSoumettre(true);
        if (!selectedTeam) {
            alert("Veuillez sélectionner une team");
            return;
        }
        try{
            await cloud('inviteTeam', {
                teamId: selectedTeam?.objectId,
                email: inviteEmail.trim(),
            });
            setShowInvite(false);
            setSelectedTeam(null);
            setInviteEmail('');
            alert('Invitation invitée');
        }catch(err: any){
            setError(err.response?.data?.error || 'Erreur d\'envoi' );
        }
    }

    const handleCreateTask = async () => {
        setSoumettre(true);
        setValidated(true);
        if (!selectedTeam) {
            alert("Veuillez sélectionner une team");
            return;
        }
        try{
            await cloud('TeamTasks', {
                teamId: selectedTeam?.objectId,
                title: taskTitle,
                description: taskDescription,
                priority: taskPriority,
                statut: taskStatut,
                assignedTo: taskAssignedTo || null,
            });
            const tasks = await cloud('getTeamTasks', {teamId: selectedTeam?.objectId});
            setTeamTask(tasks);
            setShowTask(false);
            setTaskTitle('');
            setTaskDescription('');
            setTaskPriority('low');
            setTaskStatut('to do');
        } catch(err: any) {
            setError(err.response?.data?.error || 'Erreur lors de la création de la tache')
        }
    }

    const formatDate = (date?: string): string => {
        if(!date) return '_';
        return format(new Date(date), 'dd MMM yyyy', {locale: fr})
    }

    const dateColor = (dateFin?: string): string => {
        if(!dateFin) return 'inherit';
        return isAfter(new Date(dateFin), new Date()) ? 'green' : 'red';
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
                {error && ( <Alert>{error}</Alert> )}
    
                    <Row xs={1} md={2} lg={3}>   
                        <Col> 
                            <Card className=' m-1' onClick={openModal}>
                                <div className='addt d-flex flex-column align-items-center rounded p-5'>
                                    <Plus/>
                                    <h5>Créer une nouvelle team</h5>
                                </div>
                            </Card>
                        </Col>
                        {teams.map(team => (
                            <Col> 
                                <Card className='m-2'>
                                    <Card.Header className="d-flex justify-content-end">
                                        <DropdownButton variant="outline-dark" title="Actions" id="input-group-dropdown-1">
                                            <Dropdown.Item href="#" onClick={() => {handleShow(true); selectTeam(team)}}>View tasks</Dropdown.Item>
                                            <Dropdown.Item href="#" onClick={() => openInviteModal(team)}>Invite members</Dropdown.Item>
                                            <Dropdown.Item href="#" onClick={() => openTaskModal(team)}>Add new Task</Dropdown.Item>
                                        </DropdownButton>
                                    </Card.Header>
                                    <Card.Body>
                                        <Card.Title>{team.name}</Card.Title>
                                        <Card.Text>
                                            {team.description}
                                        </Card.Text>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Col>
            </Row>

            <Modal show={showModal} onHide={closeModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        Create a new team
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form noValidate validated={validated} >
                        <FloatingLabel controlId="floatingInput" label="Team name" className="mb-3">
                            <Form.Control required type="text" placeholder="Team name" value={name} onChange={e =>setName(e.target.value)}/>
                            <Form.Control.Feedback type="invalid">Please, enter the team name</Form.Control.Feedback>
                        </FloatingLabel>
                        <FloatingLabel className="mb-3" controlId="floatingTextarea2" label="Team Description">
                            <Form.Control as="textarea" placeholder="" style={{ height: '150px' }} value={description} onChange={e =>setDescription(e.target.value)}/>
                        </FloatingLabel>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-danger" onClick={closeModal}>Cancel</Button>
                    <Button type="submit" variant="outline-success" onClick={handleAddTeam}>
                        Create Team
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={showInvite} onHide={() => {setShowInvite(false), setSelectedTeam(null), setInviteEmail('')}} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        Inviter un nouveau membre
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <FloatingLabel controlId="floatingInput" label="Email" className="mb-3">
                            <Form.Control required type="email" placeholder="Email" value={inviteEmail} onChange={e =>setInviteEmail(e.target.value)}/>
                        </FloatingLabel>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-danger" onClick={() => setShowInvite(false)}>Cancel</Button>
                    <Button type="submit" variant="outline-success" onClick={handleInvite}>
                        Envoyer
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={showTask} onHide={() => setShowTask(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        Create a task
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                <Form noValidate validated={validated} onSubmit={handleCreateTask}>
                        <FloatingLabel controlId="floatingInput" label="Task title" className="mb-3">
                            <Form.Control required type="text" placeholder="Task title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)}/>
                            <Form.Control.Feedback type="invalid">Please, enter the task title</Form.Control.Feedback>
                        </FloatingLabel>
                        <Form.Group className="mb-3 d-flex justify-content-between" controlId="Input1">
                            <Form.Label>Priority</Form.Label>
                            <Form.Check name="priority" value="extreme" label="Extreme" checked={taskPriority==='extreme'} onChange={() =>setTaskPriority('extreme')} />
                            <Form.Check name="priority" value="moderate" label="Moderate" checked={taskPriority==='moderate'} onChange={() =>setTaskPriority('moderate')} />
                            <Form.Check name="priority" value="low" label="Low" checked={taskPriority==='low'} onChange={() =>setTaskPriority('low')} />
                        </Form.Group>
                        <Form.Group className="mb-3 d-flex justify-content-between" controlId="Input1">
                            <Form.Label>Statut</Form.Label>
                            <Form.Check name="statut" value="to do" label="To do" checked={taskStatut==='to do'} onChange={() =>setTaskStatut('to do')} />
                            <Form.Check name="statut" value="in progress" label="In progress" checked={taskStatut==='in progress'} onChange={() =>setTaskStatut('in progress')} />
                            <Form.Check name="statut" value="finished" label="Finished" checked={taskStatut==='finished'} onChange={() =>setTaskStatut('finished')} />
                        </Form.Group>
                        <FloatingLabel className="mb-3" controlId="floatingTextarea2" label="Task Description">
                            <Form.Control as="textarea" placeholder="" style={{ height: '100px' }} value={description} onChange={(e) => setDescription(e.target.value)} />
                        </FloatingLabel>
                        <Form.Group className="mb-3">
                            <Form.Label>Assigner à</Form.Label>
                            <Form.Select value={taskAssignedTo} onChange={e => setTaskAssignedTo(e.target.value)}>  
                            <option value="">-- Non assigné --</option>
                        
                            {selectedTeam?.memberIds.map(memberId => (
                                <option key={memberId} value={memberId}>
                                    {selectedTeam?.memberIds}
                                </option>
                            ))}

                            {teamMember.map(member => (
                                <option value={member.objectId}>
                                    {member.lastname && member.username
                                    ? `${member.lastname} ${member.username}`
                                    : member.username
                                    }
                                </option>
                            ))}  
                            </Form.Select>
                        </Form.Group>

                        <DateRange 
                            editableDateInputs={true} 
                            onChange={(item: any) => {setPeriode([item.selection])}} 
                            moveRangeOnFirstSelection={false} 
                            ranges={periode} 
                            rangeColors={['#8E6BFF']}
                            locale={fr}
                            className="d-flex justify-content-center"
                            minDate={new Date()}
                        />

                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-danger" onClick={() => setShowTask(false)}>Cancel</Button>
                    <Button type="submit" variant="outline-success" onClick={handleCreateTask}>
                        Create Task
                    </Button>
                </Modal.Footer>
            </Modal>
            <Modal show={showAllTask} fullscreen={fullscreen} onHide={() => setShowAllTask(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Team: {selectedTeam?.name}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row xs={1} md={2} lg={3}>
                        {teamTask.length === 0 ? (
                            <p className="text-muted text-center">Aucune tâche dans cette team.</p>
                            ) : (
                            teamTask.map(task => (
                                <Col>
                                    <Card>
                                        <Card.Header>
                                                <small className="text-muted">
                                                    Assigné à : <strong>{task.assignedTo}</strong>
                                                </small>
                                        </Card.Header>
                                        <Card.Body>
                                            <Card.Title>{task.title}</Card.Title>
                                            <p><i><strong>•••{task.priority}</strong></i></p>
                                            {(task.dateDebut || task.dateFin) && (
                                                <div style={{color: dateColor(`${task.dateFin}`)}} className="d-flex justify-content-end">
                                                    {formatDate(`${task.dateDebut}`)}---{formatDate(`${task.dateFin}`)}
                                                </div>
                                            )}
                                                <Card.Text>{task.description}</Card.Text>
                                            <div className="d-flex justify-content-around">
                                                <p>Statut: <Badge>{task.statut}</Badge></p>
                                                <p><strong>Priorité: </strong><i>{task.priority}</i></p>
                                                <p><i><strong></strong></i></p>
                                            </div>           
                                        </Card.Body>
                                    </Card> 
                                </Col>
                    //       {/* Modifier le statut — visible si assigné ou owner */}
                    //       {/* {(task.assignedTo === user.objectId || selectedTeam.isOwner) && (
                    //         <Form.Select
                    //           size="sm"
                    //           style={{ width: 'auto' }}
                    //           value={task.statut}
                    //           onChange={e => handleU(task.objectId, e.target.value)}
                    //         >
                    //           <option value="to do">To do</option>
                    //           <option value="in progress">In progress</option>
                    //           <option value="finished">Finished</option>
                    //         </Form.Select>
                    //       )} */}
                    ))
                  )}
                    </Row>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default team;