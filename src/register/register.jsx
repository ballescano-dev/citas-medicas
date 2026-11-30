import { Link, redirect } from 'react-router-dom';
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
      if (response.ok) redirect('/login');
    } catch (error) {
      console.error(error);
    }

  }
  function handleSubmit(event) {
    event.preventDefault();
    let formData = {};
    formData.username = event.target.children[1].value;
    formData.password = event.target.children[3].value;
    formData.date = event.target.children[5].value;
    formData.email = event.target.children[7].value;
    formData.name = event.target.children[9].value;
    formData.lastname = event.target.children[11].value;
    formData.phone = event.target.children[13].value;
    register(formData);
  }
  return(
    <>
      <h1>Registro</h1>
      <form action="" method="post" className='input-group align-items-center' onSubmit={(e) => handleSubmit(e)}>
        <label htmlFor="name-input">Nombre</label>
        <input type="text" name="name" id="name-input" required/>
        <label htmlFor="lastname-input">Apellido</label>
        <input type="text" name="lastname" id="lastname-input" required/>
        <label htmlFor="date-input">Fecha</label>
        <input type="date" name="date" id="date-input" required/>
        <label htmlFor="email-input">Correo electrónico</label>
        <input type="email" name="email" id="email-input" required/>
        <label htmlFor="phone-input">Teléfono</label>
        <input type="tel" name="phone" id="phone-input" required/>
        <label htmlFor="username-input" className='form-label'>Usuario</label>
        <input type="text" name="username" id="username-input" className='form-control' required/>
        <label htmlFor="password-input">Contraseña</label>
        <input type="password" name="password" id="password-input" required/>
        <input type="submit" value="Registrarme"/>
      </form>
      <p>¿Ya tienes cuenta? Inicia sesión <Link to="/login">aquí</Link>.</p>
    </>
  );
}
