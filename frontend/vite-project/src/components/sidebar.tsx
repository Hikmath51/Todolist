import "../styles/style.css"
import {Nav} from "react-bootstrap";
import { House, Send, UsersRound, BadgeQuestionMark, UserPen, LogOut} from "lucide-react";
import {NavLink} from "react-router-dom";
import { useState } from "react";
import { useAuth } from '../context/AuthContext';

type User = {
    objectId: string;
    username: string;
    lastname: string;
    email: string;
    sessionToken: string;
}

const navbar = () => {

    const [user, setUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const { logout } = useAuth(); 

    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className='sidebar p-4'>
            <div className="mt-2">
                <h6>{user?.lastname}  {user?.username}</h6>
                <small> {user?.email} </small>
            </div>
            <Nav className=" d-flex flex-column justify-content-between mt-5">
                <NavLink to="/home" className="navitem"> <House /> Home</NavLink>
                <NavLink to="/invitation" className="navitem"> <Send /> Invitations</NavLink>
                <NavLink to="/team" className="navitem"> <UsersRound /> Teams</NavLink>
                <NavLink to="" className="navitem"> <BadgeQuestionMark /> Help</NavLink>
                <NavLink to="/account" className="navitem"> <UserPen /> Account</NavLink>
                <NavLink to="/" className="navitem" id="log" onClick={handleLogout} > <LogOut /> Logout</NavLink>
            </Nav>
        </div>
    );
};

export default navbar;