import { Link } from 'react-router-dom';
import * as apiService from './../apiService/api'
import './register.css';

export default function Register() {
  async function register(event) {
    event.preventDefault();
    try {
      let formData = {};
      const body = {
        'username': formData.username,
        'password': formData.password,
        'date': formData.date,
        'email': formData.email,
        'name': formData.name,
        'lastname': formData.lastname,
        'phone': formData.phone
      };
      const response = await apiService.register(body);
    } catch (error) {
      console.error(error);
    }

  }
  async function handleSubmit(event) {
    event.preventDefault();
    let formData = {};
    console.log(event.target.children[1].value, event.target.children[3].value)
    formData.username = event.target.children[1].value;
    formData.password = event.target.children[3].value;
    register(formData);
  }
  return(
    <>
      <h1>Registro</h1>
      <form action="" method="post" className='input-group align-items-center' onSubmit={(e) => handleSubmit(e)}>
        <label htmlFor="username-input" className='form-label'>Usuario</label>
        <input type="text" name="username" id="username-input" className='form-control' />
        <label htmlFor="password-input">Contraseña</label>
        <input type="password" name="password" id="password-input" />
        <input type="submit" value="Iniciar sesión"/>
      </form>
      <p>Ya tienes cuenta? Inicia sesión <Link to="/login">aquí</Link>.</p>
    </>
  );
}
