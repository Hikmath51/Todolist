
import { createContext, useState, useContext, ReactNode } from 'react';
import axios from 'axios';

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

type AuthContextType = {
    user: User | null;
    login: (userData: User) => void;
    logout: () => Promise<void>;

};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

    const [user, setUser] = useState<User | null>(() => {
      const stored = localStorage.getItem('todo-user');
      return stored ? JSON.parse(stored) : null;
    });

    const login = (userData: User) => {
        setUser(userData);
        localStorage.setItem('todo-user', JSON.stringify(userData));
        localStorage.setItem('todo-token', userData.sessionToken);
        api.defaults.headers['X-Parse-Session-Token'] = userData.sessionToken;
        console.log(' Session ouverte :', userData.username);
    };

    const logout = async () => {
        try {
          const token = localStorage.getItem('todo-token');
          if (token) {
            await api.post('/logout', {}, {
              headers: { 'X-Parse-Session-Token': token },
            });
            console.log(' Session Parse fermée');
          }
        } catch (err) {
          console.warn(' Logout Parse :', err);
        }
    
        setUser(null);
        localStorage.removeItem('todo-user');
        localStorage.removeItem('todo-token');
        delete api.defaults.headers['X-Parse-Session-Token'];
        console.log('Déconnexion complète');
    };
    
    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
    return context;
};

export default AuthProvider;