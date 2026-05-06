import "../styles/style.css"
import {Container, Row, Col, Card, Dropdown,DropdownButton, Image, Modal, Form, FloatingLabel, Button, Badge} from 'react-bootstrap';
import {Plus, AlarmClockCheck, Search} from 'lucide-react'
import { useEffect, useState } from "react"
import axios from 'axios';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { DateRange, type Range } from 'react-date-range';
import { format, isAfter } from "date-fns";
import { fr } from "date-fns/locale";
import note from "../assets/tache.jpg"

const api = axios.create ({
    baseURL : "http://localhost:1337/parse",
    headers : {
        'X-Parse-Application-Id': "todo-list",
        'Content-Type': 'application/json',
    },
});

const setSessionToken = (token: string | null) => {
    if(token) {
        api.defaults.headers['X-Parse-Session-Token'] = token;
    } else {
        delete api.defaults.headers['X-Parse-Session-Token'];
    }
};

type Task = {
    objectId:String;
    title:string;
    priority: 'low' | 'moderate' | 'extreme';
    statut: 'to do' | 'in progress' | 'finished';
    description?: string;
    completed: boolean;
    dateDebut?: String;
    dateFin?: String;
    completedAt?: Date;
    userId: string;
    createdAt: Date;
}

type User = {
    objectId: string;
    username: string;
    lastname: string;
    email: string;
    sessionToken: string;
}

const PriorityBorder :Record<string, string> = {
    extreme: 'danger',
    moderate: 'info',
    low: 'success'
}

const StatutBadge: Record<string, string> = {
    'to do': 'secondary',
    'in progress':'dark',
    'finished': 'info'
}

const todolist = () => {

    const [show, setShow] = useState(false);
    const [selectTask, setSelectTask] = useState<Task | null>(null);
    const handleClose = () => setShow(false);
    // const handleShow = (task: Task) => {
    //     setSelectTask(task);
    //     setShow(true);
    // }

    const [showModal, setShowModal] = useState(false);
    const openModal = () => setShowModal(true);
    const closeModal = () => {
        setShowModal(false);
        setTitle('');
        setPriority('low');
        setStatut('to do');
        setDescription('');
    }

    const [periode, setPeriode] = useState<Range[]>([
        {
          startDate: new Date(),
          endDate: new Date(),
          key: 'selection'
        }
    ]); 
   
    const [tasks, setTasks] = useState<Task[]>([]);
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState<'low' | 'moderate' | 'extreme'>('low');
    const [statut, setStatut] = useState<'to do' | 'in progress' | 'finished'>('to do');
    const [description, setDescription] = useState('');
    const [soumettre, setSoumettre] = useState(false);

    const [showEditModal, setShowEditModal] = useState(false);
    const [editTasks, setEditTasks] = useState<Task | null>(null);
    const openEditModal = (task: Task) => {
        setEditTasks(task);
        setEditPeriode([{
            startDate: task.dateDebut ? new Date(`${task.dateDebut}`) : new Date(),
            endDate: task.dateFin ? new Date(`${task.dateFin}`) : new Date(),
            key: 'selection'
        }])
        setShowEditModal(true); 
    }
    const [editPeriode, setEditPeriode] = useState<Range[]>([
        {
          startDate: new Date(),
          endDate: new Date(),
          key: 'selection'
        }
    ]); 

    const [validated, setValidated] = useState(false);

    const [user, setUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    useEffect(() =>{
        const token = localStorage.getItem('sessionToken');
        if (token) {
            setSessionToken(token);
            console.log('Token injecté');            
        } else {
            console.warn('Aucun token dans localStorage');
            
        }
    }, []);

    const load = async () => {
        if (!user?.objectId) return;

        try{
            const where = JSON.stringify({ userId: user?.objectId});
            const res = await api.get(`/classes/Task?where=${encodeURIComponent(where)}&order=-createdAt`);
            setTasks(res.data.results);
            console.log(where);     
        }catch{
            console.log('Impossible de charger les taches');
        }
    };

    useEffect(() => {
        if(!user?.objectId) {
            console.warn('Utilisateur non authentifié');
            return;
        }
        load();
    }, [user]);

    const handleAddTask = async () => {
        setSoumettre(true);
        setValidated(true);
        try {
            await api.post('/classes/Task', {
                title,
                priority,
                statut,
                description,
                completed:false,
                dateDebut: periode[0].startDate?.toISOString(),
                dateFin: periode[0].endDate?.toISOString(),
                userId: user?.objectId,

            });
            closeModal();
            load();
        } catch (err: any) {
            console.error("Erreur lors de l'ajout de la tache:", err.response?.data?.error || err.message);
        } finally {
            setSoumettre(false)
        }
    };

    const handleUpdateTask = async () => {
        if (!editTasks || !editTasks.title.trim()) return;
        setSoumettre(true);
        setValidated(true);
        try{
            await api.put(`/classes/Task/${editTasks.objectId}`, {
                title: editTasks.title,
                priority: editTasks.priority,
                statut: editTasks.statut,
                description: editTasks.description,
                dateDebut: editPeriode[0].startDate?.toISOString(),
                dateFin: editPeriode[0].endDate?.toISOString(),
            });
            setShowEditModal(false);
            load();
        }catch (err: any) {
            console.error('Erreur lors de la modification de la tache:');   
        } finally {
            setSoumettre(false);
        }
    }

    const handleDeleteTask = async (id: string) => {
        try {
            await api.delete(`/classes/Task/${id}`);
            setTasks(prev => prev.filter(t => t.objectId !==id));
        } catch (err) {
            console.error("Erreur de suppression de la tache:", err);
        }
    }

    const handleCompleted = async (task: Task) => {
        const newCompleted = !task.completed
        try{
            await api.put(`/classes/Task/${task.objectId}`, {
                completed: newCompleted, 
            });
            load();
        }catch {
            console.error('Problème de mise à jour')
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

    const [search, setSearch] = useState('');
    
    const filtered = tasks.filter((e) =>
        `${e.title}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <Container fluid className='flex-column shadow-sm p-3 m-4'>
                <Col className="d-none d-md-flex w-50 sear">
                    <Form.Control type="text" placeholder="Search your task here ..." className="me-2" value={search} onChange={(e) => setSearch(e.target.value)}/>
                    <Button variant="primary"><Search /></Button>
                </Col>
                <Row>
                    <Col className=" d-flex flex-row ">
                        <AlarmClockCheck />  <p className='p1'> Tasks</p>
                    </Col>
                    <Col className=" d-flex flex-row justify-content-end" onClick={openModal}>
                        <Plus className="hash"/> <p>Add Task</p>
                    </Col>
                </Row>
                <div>
                    {filtered.map(task => (
                            <Card border={PriorityBorder[task.priority]} className="m-4">
                                <Card.Header className="d-flex justify-content-between">
                                <Form.Check type="switch" id="custom-switch" checked={task.completed} onChange={() =>handleCompleted(task)} label="Mark as completed"/>
                                    <DropdownButton variant="outline-dark" title="Actions" id={`dropdown-${task.objectId}`}>
                                        <Dropdown.Item onClick={() => {setSelectTask(task); setShow(true); }}>View</Dropdown.Item>
                                        <Dropdown.Item onClick={() => openEditModal(task)}>Update</Dropdown.Item>
                                        <Dropdown.Item onClick={() => handleDeleteTask(`${task.objectId}`)}>Delete</Dropdown.Item>
                                    </DropdownButton>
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
                                        <p>Statut:  <Badge bg={StatutBadge[task.statut]}>{task.statut}</Badge></p>
                                        <p><strong>Priorité: </strong><i>{task.priority}</i></p>
                                        <p><i><strong></strong></i></p>
                                    </div>           
                                </Card.Body>
                            </Card> 
                        ))
                    }
                </div>
            </Container>

            <Modal className="details" aria-labelledby="contained-modal-title-vcenter" centered show={show} onHide={handleClose}>
                
                <Modal.Header className="d-flex flex-row">
                    <div>
                        <Image src={note} className="im"rounded/>
                    </div>
                    <div className="d-flex flex-column ms-4">
                        <Modal.Title id="contained-modal-title-vcenter">{selectTask?.title} </Modal.Title>
                        <p><i className="pri">Priority:  </i>{selectTask?.priority}</p>
                        <p><i className="pri">Statut: </i>{selectTask?.statut}</p>
                        <p className="cree"><strong>Crée le:</strong> {selectTask && new Date(selectTask.createdAt).toLocaleDateString('fr-FR')} </p>
                    </div>   
                </Modal.Header>
                <Modal.Body>
                {(selectTask?.dateDebut || selectTask?.dateFin) && (
                    <div style={{color: dateColor(`${selectTask?.dateFin}`)}} className="d-flex justify-content-end">
                        {formatDate(`${selectTask?.dateDebut}`)}---{formatDate(`${selectTask?.dateFin}`)}
                    </div>
                )}
                    <h4>Description:</h4>
                    <p>{selectTask?.description}</p>
                </Modal.Body>
            </Modal>

            <Modal show={showModal} onHide={closeModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        Add New task
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form noValidate validated={validated} onSubmit={handleAddTask}>
                        <FloatingLabel controlId="floatingInput" label="Task title" className="mb-3">
                            <Form.Control required type="text" placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)}/>
                            <Form.Control.Feedback type="invalid">Please, enter the task title</Form.Control.Feedback>
                        </FloatingLabel>
                        <Form.Group className="mb-3 d-flex justify-content-between" controlId="Input1">
                            <Form.Label>Priority</Form.Label>
                            <Form.Check name="priority" value="extreme" label="Extreme" checked={priority==='extreme'} onChange={() =>setPriority('extreme')} />
                            <Form.Check name="priority" value="moderate" label="Moderate" checked={priority==='moderate'} onChange={() =>setPriority('moderate')} />
                            <Form.Check name="priority" value="low" label="Low" checked={priority==='low'} onChange={() =>setPriority('low')} />
                        </Form.Group>
                        <Form.Group className="mb-3 d-flex justify-content-between" controlId="Input1">
                            <Form.Label>Statut</Form.Label>
                            <Form.Check name="statut" value="to do" label="To do" checked={statut==='to do'} onChange={() =>setStatut('to do')} />
                            <Form.Check name="statut" value="in progress" label="In progress" checked={statut==='in progress'} onChange={() =>setStatut('in progress')} />
                            <Form.Check name="statut" value="finished" label="Finished" checked={statut==='finished'} onChange={() =>setStatut('finished')} />
                        </Form.Group>
                        <FloatingLabel className="mb-3" controlId="floatingTextarea2" label="Task Description">
                            <Form.Control as="textarea" placeholder="" style={{ height: '100px' }} value={description} onChange={(e) => setDescription(e.target.value)} />
                        </FloatingLabel>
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
                    <Button variant="outline-danger" onClick={closeModal}>Cancel</Button>
                    <Button type="submit" variant="outline-success" onClick={handleAddTask}>
                        Create Task
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        Update task
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form noValidate validated={validated} onSubmit={handleUpdateTask}>
                        <FloatingLabel controlId="floatingInput" label="Task title" className="mb-3">
                            <Form.Control required type="text" placeholder="Task title" value={editTasks?.title} onChange={e => setEditTasks(prev => prev ? { ...prev, title: e.target.value} : prev)} />
                            <Form.Control.Feedback type="invalid">Please, enter the task title</Form.Control.Feedback>
                        </FloatingLabel>
                        <Form.Group className="mb-3 d-flex justify-content-between" controlId="Input1">
                            <Form.Label>Priority</Form.Label>
                            <Form.Check name="editPriority" value="extreme" label="Extreme" checked={editTasks?.priority==='extreme'} onChange={() =>setEditTasks(prev => prev ? { ...prev, priority: 'extreme'} : prev)} />
                            <Form.Check name="editPriority" value="moderate" label="Moderate" checked={editTasks?.priority==='moderate'} onChange={() =>setEditTasks(prev => prev ? { ...prev, priority: 'moderate'} : prev)} />
                            <Form.Check name="editPriority" value="low" label="Low" checked={editTasks?.priority==='low'} onChange={() =>setEditTasks(prev => prev ? { ...prev, priority: 'low'} : prev)} />
                        </Form.Group>
                        <Form.Group className="mb-3 d-flex justify-content-between" controlId="Input1">
                            <Form.Label>Statut</Form.Label>
                            <Form.Check name="editstatut" value="todo" label="To do" checked={editTasks?.statut==='to do'} onChange={() =>setEditTasks(prev => prev ? { ...prev, statut: 'to do'} : prev)} />
                            <Form.Check name="editstatut" value="in progress" label="In progress" checked={editTasks?.statut==='in progress'} onChange={() =>setEditTasks(prev => prev ? { ...prev, statut: 'in progress'} : prev)} />
                            <Form.Check name="editstatut" value="finished" label="Finished" checked={editTasks?.statut==='finished'} onChange={() =>setEditTasks(prev => prev ? { ...prev, statut: 'finished'} : prev)} />
                        </Form.Group>
                        <FloatingLabel className="mb-3" controlId="floatingTextarea2" label="Task Description">
                            <Form.Control as="textarea" placeholder="" style={{ height: '100px' }} value={editTasks?.description || ''} onChange={e => setEditTasks(prev => prev ? { ...prev, description: e.target.value} : prev)} />
                        </FloatingLabel>
                        <DateRange 
                            editableDateInputs={true} 
                            onChange={(item: any) => setEditPeriode([item.selection])} 
                            moveRangeOnFirstSelection={false} 
                            ranges={editPeriode}
                            rangeColors={['#8E6BFF']}
                            locale={fr} 
                            className="d-flex justify-content-center"
                            minDate={new Date()}
                        />
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-danger" onClick={() => setShowEditModal(false)}>Cancel</Button>
                    <Button variant="outline-success" onClick={handleUpdateTask} 
                    // disabled={soumettre}
                    >
                        Save Change
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default todolist;
