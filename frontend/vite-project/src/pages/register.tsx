import { Container, Form, FloatingLabel, Button, Image, Alert} from 'react-bootstrap'; 
import inscrire from '../assets/inscrire.jpg';
import { NavLink } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';

const api = axios.create ({
    baseURL : "http://localhost:1337/parse",
    headers : {
        'X-Parse-Application-Id': "todo-list",
        'Content-Type': 'application/json',
    },
});

const register = () => {

    const [lastname, setLastname] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [soumettre, setSoumettre] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const handleRegister = async () => {

        setError(null);

        if (!lastname.trim()) {
            return setError('The lastname is required');
        }
        if (password !== confirmPassword) {
            return setError('The passwords do not match, please try again');
        }
        if (password.length < 6) {
            return setError('The password must contain at least 6 characters');
        }
        setSoumettre(true);

        try{
            await api.post('/users', {
                lastname: lastname,
                email: email.trim().toLowerCase(),
                username: username.trim(),
                password,
            })
            setError('Un mail vous a été envoyé');
        }catch (err: any){
            console.log({ lastname, email, username, password });
            setError(err.response?.data?.error || 'Erreur lors de l\'inscription.'); 
        }finally{
            setSoumettre(false);
        }
    };

    return (
        <div className='carre d-flex justify-content-center align-items-center'>
            <Container className='carr p-5 d-flex justify-content-between'>         
                <Container className='d-none d-lg-flex'>
                    <Image src={inscrire} className='imgi' />
                </Container>
                <Container className=''>
                    {error && <Alert variant="danger">{error}</Alert>}
                   
                    <h1>Sign Up</h1>
                    <Form>
                        <FloatingLabel controlId="floatingInput" label="Enter Last Name" className="mb-3">
                            <Form.Control required type="text" placeholder="Enter Last Name" value={lastname} onChange={(e) => setLastname(e.target.value)}/>
                            <Form.Control.Feedback type="invalid">Please, enter your last name</Form.Control.Feedback>
                        </FloatingLabel>
                        <FloatingLabel controlId="floatingInput" label="Enter Username" className="mb-3">
                            <Form.Control required type="text" placeholder="Enter Username" value={username} onChange={(e) => setUsername(e.target.value)} />
                            <Form.Control.Feedback type="invalid">Please, enter your username</Form.Control.Feedback>
                        </FloatingLabel>
                        <FloatingLabel controlId="floatingInput" label="Enter Email" className="mb-3">
                            <Form.Control required type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)}/>
                            <Form.Control.Feedback type="invalid">Please, enter your email</Form.Control.Feedback>
                        </FloatingLabel>
                        <FloatingLabel controlId="floatingInput" label="Enter Password" className="mb-3">
                            <Form.Control required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}/>
                            <Form.Control.Feedback type="invalid">Please, choose your password</Form.Control.Feedback>
                        </FloatingLabel>
                        <FloatingLabel controlId="floatingInput" label="Confirm Password" className="mb-3">
                            <Form.Control required type="password" placeholder="Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}/>
                        </FloatingLabel>
                        <Form.Group className="mb-3">
                            <Form.Check required type="checkbox" label="I agree to all terms"  />
                        </Form.Group>
                        <Button variant='primary' onClick={handleRegister}>Register</Button>
                        <p>Already have an account? <NavLink to="/"> Sign In</NavLink> </p>
                    </Form>
                </Container>
            </Container>
        </div>
    );
};

export default register;
