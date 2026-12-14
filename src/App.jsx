import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Home from './home/home';
import Dashboard from './home/dashboard';
import MyProfile from './my-profile/my-profile';

export default function App() {
  const [registeredUser, setRegisteredUser] = useState(null);
  const [authenticatedUser, setAuthenticatedUser] = useState(null);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={
        <Home
          registeredUser={registeredUser}
          onRegistered={setRegisteredUser}
          onAuthenticated={setAuthenticatedUser}
        />
      } />
      <Route path="/register" element={
        <Home
          registeredUser={registeredUser}
          onRegistered={setRegisteredUser}
          onAuthenticated={setAuthenticatedUser}
        />
      } />
      <Route
        path="/my-profile"
        element={<MyProfile user={authenticatedUser} />}
      />
      <Route
        path="/home"
        element={authenticatedUser
          ? <Dashboard user={authenticatedUser} onLogout={() => setAuthenticatedUser(null)} />
          : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
