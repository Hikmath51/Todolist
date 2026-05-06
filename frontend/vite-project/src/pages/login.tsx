import { Container, Form, FloatingLabel, Button, Image, Alert} from 'react-bootstrap'; 
import connecter from '../assets/connecter.png';
import { NavLink } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const api = axios.create ({
    baseURL : "http://localhost:1337/parse",
    headers : {
        'X-Parse-Application-Id': "todo-list",
        'Content-Type': 'application/json',
    },
});

type User = {
    objectId: string;
    username: string;
    lastname: string;
    email: string;
    sessionToken: string;
}


const login = () => {

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [soumettre, setSoumettre] = useState(false);

    const navigate = useNavigate();

    const [error, setError] = useState<string | null>(null);
    
    const { login } = useAuth();
    const handleLogin = async () => {
        setError(null);

        if (!username.trim() || !password.trim()) {
            return setError('Username and password are required');
        }
        setSoumettre(true)
        try{

            const res = await api.get('/login', {
                params: {
                    username,
                    password, 
                }
            });
            console.log("RES :", res.data);
            const userData : User = {
                objectId: res.data.objectId,
                username: res.data.username,
                lastname: res.data.lastname,
                email: res.data.email,
                sessionToken: res.data.sessionToken,
            };
            
            console.log('Vous etes à présent connecter')

            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('sessionToken', userData.sessionToken);

            api.defaults.headers['X-Parse-Session-Token'] = userData.sessionToken;
            login(userData);     
            navigate('/home');
        }catch (err: any){
            setError(err.response?.data?.error || 'Erreur lors de la connexion.');
        }finally{
            setSoumettre(false);
        }
    }

    return (
        <div className='carre d-flex justify-content-center align-items-center'>
            <Container className='carr p-5 d-flex justify-content-between'>                   
                <Container className=''>
                    <h1>Sign In</h1>
                    <Form>
                        {error && <Alert variant="danger">{error}</Alert>}
                        <FloatingLabel controlId="floatingInput" label="Enter Username" className="mb-3">
                            <Form.Control required type="text" placeholder="Enter Username" value={username} onChange={(e) => setUsername(e.target.value)} />
                        </FloatingLabel>
                        <FloatingLabel controlId="floatingInput" label="Enter Password" className="mb-3">
                            <Form.Control required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}/>
                        </FloatingLabel>
                        <Form.Group className="mb-3">
                            <Form.Check type="checkbox" label="Remember me"  />
                        </Form.Group>
                        <Button variant='primary' onClick={handleLogin}>Login</Button>
                        <p>Don't have an account? <NavLink to="/register">Create one</NavLink></p>
                    </Form>
                </Container>
                <Container className='d-none d-lg-flex'>
                    <Image src={connecter} className='imgc' />
                </Container>
            </Container>
        </div>
    );
};

export default login;