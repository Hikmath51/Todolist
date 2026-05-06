
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Props {
    children: React.ReactNode;
}

const ProtectedRoutes = ({ children }: Props) => {
    const { user } = useAuth();

    console.log("PROTECTED USER :", user);

    if (!user) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoutes;