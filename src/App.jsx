import { Navigate, Route, Routes } from 'react-router-dom';
import { TOKEN } from './config';
import Login from './login/login';
import Register from './register/register';
import { Home } from './home/home';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={TOKEN ? <Home /> : <Login />} />
      <Route path="/login" element={TOKEN ? <Home /> : <Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
