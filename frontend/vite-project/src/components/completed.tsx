// import { createContext, useState, useContext, useEffect, ReactNode } from 'react';
// import { auth, signOut, onAuthStateChanged, type FirebaseUser } from '../firebaseConfig';
// import axios from 'axios';

// const api = axios.create({
//   baseURL: import.meta.env.VITE_SERVER_URL,
//   headers: {
//     'X-Parse-Application-Id': import.meta.env.VITE_APP_ID,
//     'Content-Type': 'application/json',
//   },
// });

// // ─── Types ─────────────────────────────────────────────────────────────────
// type User = {
//   objectId: string;
//   firstname: string;
//   lastname: string;
//   email: string;
//   sessionToken: string;
// };

// type AuthContextType = {
//   user: User | null;
//   firebaseUser: FirebaseUser | null;
//   loading: boolean;
//   login: (userData: User) => void;
//   logout: () => Promise<void>;
//   updateUser: (userData: Partial<User>) => void;
// };

// // ─── Création du contexte ──────────────────────────────────────────────────
// const AuthContext = createContext<AuthContextType | null>(null);

// // ─── Provider ──────────────────────────────────────────────────────────────
// export const AuthProvider = ({ children }: { children: ReactNode }) => {

//   const [user, setUser] = useState<User | null>(() => {
//     const stored = localStorage.getItem('todo-user');
//     return stored ? JSON.parse(stored) : null;
//   });

//   const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

//   // true pendant que Firebase vérifie la session au démarrage
//   const [loading, setLoading] = useState(true);

//   // ── Écoute les changements de session Firebase ─────────────────────────
//   // Cela couvre : rafraîchissement de la page, expiration du token, etc.
//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
//       setFirebaseUser(fbUser);

//       if (!fbUser) {
//         // Firebase dit que personne n'est connecté → on nettoie tout
//         setUser(null);
//         localStorage.removeItem('todo-user');
//         localStorage.removeItem('todo-token');
//         delete api.defaults.headers['X-Parse-Session-Token'];
//       } else {
//         // Firebase confirme la session → on restaure le token Parse
//         const token = localStorage.getItem('todo-token');
//         if (token) {
//           api.defaults.headers['X-Parse-Session-Token'] = token;
//         }
//       }

//       setLoading(false);
//     });

//     // Nettoyage de l'écouteur au démontage
//     return () => unsubscribe();
//   }, []);

//   // ── Login : appelé après une connexion réussie ─────────────────────────
//   const login = (userData: User) => {
//     setUser(userData);
//     localStorage.setItem('todo-user', JSON.stringify(userData));
//     localStorage.setItem('todo-token', userData.sessionToken);
//     api.defaults.headers['X-Parse-Session-Token'] = userData.sessionToken;
//     console.log('✅ Session ouverte :', userData.firstname);
//   };

//   // ── Logout : déconnecte Firebase ET Parse ─────────────────────────────
//   const logout = async () => {
//     try {
//       // 1. Fermer la session Parse côté serveur
//       const token = localStorage.getItem('todo-token');
//       if (token) {
//         await api.post('/logout', {}, {
//           headers: { 'X-Parse-Session-Token': token },
//         });
//         console.log('✅ Session Parse fermée');
//       }
//     } catch (err) {
//       // On continue même si Parse échoue (token peut-être déjà expiré)
//       console.warn('⚠️ Logout Parse :', err);
//     }

//     try {
//       // 2. Déconnecter Firebase
//       await signOut(auth);
//       console.log('✅ Session Firebase fermée');
//     } catch (err) {
//       console.warn('⚠️ Logout Firebase :', err);
//     }

//     // 3. Nettoyer le state et le localStorage
//     setUser(null);
//     setFirebaseUser(null);
//     localStorage.removeItem('todo-user');
//     localStorage.removeItem('todo-token');
//     delete api.defaults.headers['X-Parse-Session-Token'];
//     console.log('👋 Déconnexion complète');
//   };

//   // ── Mettre à jour les infos du user sans se déconnecter ───────────────
//   const updateUser = (userData: Partial<User>) => {
//     setUser(prev => {
//       if (!prev) return null;
//       const updated = { ...prev, ...userData };
//       localStorage.setItem('todo-user', JSON.stringify(updated));
//       return updated;
//     });
//   };

//   return (
//     <AuthContext.Provider value={{ user, firebaseUser, loading, login, logout, updateUser }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// // ─── Hook personnalisé ────────────────────────────────────────────────────
// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
//   return context;
// };

// export default AuthProvider;


// import { Navigate } from 'react-router-dom';
// import { Container, Spinner } from 'react-bootstrap';
// import { useAuth } from '../../context/AuthContext';

// interface Props {
//   children: React.ReactNode;
//   requireVerified?: boolean; // bloque si email non vérifié
// }

// const ProtectedRoute = ({ children, requireVerified = true }: Props) => {
//   const { user, firebaseUser, loading } = useAuth();

//   // ── Pendant que Firebase vérifie la session ────────────────────────────
//   if (loading) {
//     return (
//       <Container
//         className="d-flex justify-content-center align-items-center"
//         style={{ minHeight: '100vh' }}
//       >
//         <Spinner animation="border" />
//       </Container>
//     );
//   }

//   // ── Pas de session Parse → login ──────────────────────────────────────
//   if (!user) {
//     return <Navigate to="/login" replace />;
//   }

//   // ── Email Firebase non vérifié → bloque l'accès ───────────────────────
//   if (requireVerified && firebaseUser && !firebaseUser.emailVerified) {
//     return <Navigate to="/email-non-verifie" replace />;
//   }

//   return <>{children}</>;
// };

// export default ProtectedRoute;


// import { Container, Card, Button, Alert } from 'react-bootstrap';
// import { auth, sendEmailVerification } from '../firebaseConfig';
// import { useAuth } from '../context/AuthContext';
// import { useState } from 'react';

// const EmailNonVerifie = () => {
//   const { logout, firebaseUser } = useAuth();
//   const [sent, setSent] = useState(false);

//   const handleResend = async () => {
//     try {
//       if (firebaseUser) {
//         await sendEmailVerification(firebaseUser);
//         setSent(true);
//       }
//     } catch {
//       console.error('Erreur lors du renvoi');
//     }
//   };

//   return (
//     <Container
//       className="d-flex justify-content-center align-items-center"
//       style={{ minHeight: '100vh' }}
//     >
//       <Card style={{ maxWidth: '460px', width: '100%' }} className="p-4 shadow text-center">
//         <div style={{ fontSize: '48px' }}>📬</div>
//         <h5 className="mt-3">Email non vérifié</h5>
//         <p className="text-muted">
//           Veuillez cliquer sur le lien envoyé à <strong>{firebaseUser?.email}</strong>
//           {' '}pour activer votre compte.
//         </p>
//         {sent && <Alert variant="success">Email renvoyé !</Alert>}
//         <Button variant="outline-primary" className="mb-2" onClick={handleResend}>
//           Renvoyer l'email
//         </Button>
//         <Button variant="outline-danger" onClick={logout}>
//           Se déconnecter
//         </Button>
//       </Card>
//     </Container>
//   );
// };

// export default EmailNonVerifie;


// import { BrowserRouter, Routes, Route } from 'react-router-dom';
// import { AuthProvider } from './context/AuthContext';
// import ProtectedRoute from './components/Auth/ProtectedRoute';
// import Login from './components/Auth/Login';
// import Register from './components/Auth/Register';
// import EmailNonVerifie from './pages/EmailNonVerifie';
// import Todolist from './components/todolist';
// import TeamPage from './pages/Team';

// function App() {
//   return (
//     <BrowserRouter>
//       <AuthProvider>
//         <Routes>
//           {/* Routes publiques */}
//           <Route path="/" element={<Register />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/email-non-verifie" element={<EmailNonVerifie />} />

//           {/* Routes protégées */}
//           <Route path="/home" element={
//             <ProtectedRoute>
//               <Todolist />
//             </ProtectedRoute>
//           } />
//           <Route path="/team" element={
//             <ProtectedRoute>
//               <TeamPage />
//             </ProtectedRoute>
//           } />
//         </Routes>
//       </AuthProvider>
//     </BrowserRouter>
//   );
// }

// export default App;

// Remplace
// navigate('/home') + localStorage.setItem(...)

// Par
// const { login } = useAuth();

// // Dans handleLogin après succès :
// login(user);       // ← le contexte gère localStorage + axios + state
// navigate('/home');


// import { useAuth } from '../context/AuthContext';

// const Todolist = () => {
//   const { user, logout } = useAuth(); // ← remplace les props

//   const handleLogout = async () => {
//     await logout(); // ← gère Firebase + Parse + localStorage
//     // La navigation est automatique grâce à onAuthStateChanged
//     // qui détecte la déconnexion et redirige vers /login
//   };

//   // ...
//   return (
//     <Button variant="outline-danger" size="sm" onClick={handleLogout}>
//       Déconnexion
//     </Button>
//   );
// };