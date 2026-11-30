import { Link } from 'react-router-dom';
import * as apiService from './../apiService/api'
import './login.css';

export default function Login() {
  async function login(data) {
    try {
      const body = {
        'username': data.username,
        'password': data.password
      }
      const response = await apiService.login(JSON.stringify(body));
      localStorage.setItem('access_token', response.access_token);
    } catch (error) {
      console.error(error);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    let formData = {};
    console.log(event.target.children[1].value, event.target.children[3].value)
    formData.username = event.target.children[1].value;
    formData.password = event.target.children[3].value;
    login(formData);
  }

  return(<>
    <h1>Iniciar sesión</h1>
    <form action="" method="post" className='input-group align-items-center' onSubmit={(e) => handleSubmit(e)}>
      <label htmlFor="username-input" className='form-label'>Usuario</label>
      <input type="text" name="username" id="username-input" className='form-control' required/>
      <label htmlFor="password-input">Contraseña</label>
      <input type="password" name="password" id="password-input" required/>
      <input type="submit" value="Iniciar sesión"/>
    </form>
    <p>¿No tienes cuenta? Regístrate gratis <Link to="/register">aquí</Link>.</p>
  </>);
}
