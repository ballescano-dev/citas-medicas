import { Link } from 'react-router-dom';
import './login.css';

export default function Login() {
  return(<>
    <h1>Iniciar sesión</h1>
    <form action="" method="post" className='input-group align-items-center'>
      <label htmlFor="username-input" className='form-label'>Usuario</label>
      <input type="text" name="username" id="username-input" className='form-control' />
      <label htmlFor="password-input">Contraseña</label>
      <input type="password" name="password" id="password-input" />
      <input type="submit" value="Iniciar sesión" />
    </form>
    <p>¿No tienes cuenta? Regístrate gratis <Link to="/register">aquí</Link>.</p>
  </>);
}
