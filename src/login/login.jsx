import { Link } from 'react-router-dom';
import * as apiService from '../services/api-service'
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
    let formData = {
      'username': event.target.elements.username.value,
      'password': event.target.elements.password.value
    };
    login(formData);
  }

  return (
    <>
      <section className="primary-container">
        <h1>Iniciar sesión</h1>
        <form action="" method="post" onSubmit={(e) => handleSubmit(e)}>
          <div className="item-group">
            <label htmlFor="username-input" className="form-label">Usuario</label>
            <input type="text" name="username" id="username-input" className="form-control" required/>
          </div>
          <div className="item-group">
            <label htmlFor="password-input">Contraseña</label>
            <input type="password" name="password" id="password-input" className="form-control" required/>
          </div>
          <input type="submit" value="Iniciar sesión"/>
        </form>
        <p>¿No tienes cuenta? Regístrate <Link to="/register">aquí</Link>.</p>
      </section>
    </>
  );
}
