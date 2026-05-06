import Home from './pages/home';
import { Routes, Route} from 'react-router-dom';
import Invitation from './pages/invitations';
import Account from './pages/profil';
import Register from './pages/register';
import Login from './pages/login';
import Team from './pages/team';
import { AuthProvider} from './context/AuthContext';
import ProtectedRoutes from './pages/protectedRoutes';

const App = () => {
  return (
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login/>}/>
          <Route path="/register" element={<Register/>}/>
  
          <Route path="/home" element={
            <ProtectedRoutes>
              <Home/>
            </ProtectedRoutes>
          } />

          <Route path="/team" element={
            <ProtectedRoutes>
              <Team />
            </ProtectedRoutes>
          } />

          <Route path="/invitation" element={
            <ProtectedRoutes>
              <Invitation/>
            </ProtectedRoutes>
          } />
          <Route path="/account" element={
            <ProtectedRoutes>
              <Account/>
            </ProtectedRoutes>
          } />
        </Routes>
      </AuthProvider>
  );
}

export default App;