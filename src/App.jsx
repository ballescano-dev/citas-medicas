import { Navigate, Route, Routes } from 'react-router-dom';
// import { TOKEN } from './config';
// import Register from './register/register';
// import Login from './login/login';
import Home from './home/home';

export default function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* <Route path="/login" element={<Login />} /> */}
        {/* <Route path="/register" element={<Register />} /> */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Home />
    </>
  );
}
