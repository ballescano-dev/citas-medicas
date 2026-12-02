import { Link, Route, Routes } from 'react-router-dom';
import './header.css';
import Login from '../login/login';
import Register from '../register/register';

export function Header() {
  return (
    <>
    <nav>
      <Link to="/register">Registrarme</Link>
      <Link to="/login">Iniciar sesión</Link>
    </nav>

    <Routes>
      <Route path='/register' element={<Register/>}/>
      <Route path='/login' element={<Login/>}/>
    </Routes>
    </>
  );
}
