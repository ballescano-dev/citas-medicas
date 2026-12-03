import { redirect } from 'react-router-dom';
import * as apiService from '../services/api-service'
import './register.css';

export default function Register() {
  async function register(event, formData) {
    event.preventDefault();
    try {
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
    const formData = {
      'username': event.target.elements.username.value,
      'password': event.target.elements.password.value,
      'date': event.target.elements.date.value,
      'email': event.target.elements.email.value,
      'name': event.target.elements.name.value,
      'lastname': event.target.elements.lastname.value,
      'phone': event.target.elements.phone.value
    };
    register(formData);
  }
  return (
    <>
      <section id="register" className="col-12 primary-container">
        <h1>Registro</h1>
        <form action="#" method="post" onSubmit={(e) => handleSubmit(e)}>
          <div className="input-group">
            <label htmlFor="name-input">Nombre</label>
            <input type="text" name="name" id="name-input" className='form-control' required/>
          </div>
          <div className="input-group">
            <label htmlFor="lastname-input">Apellido</label>
            <input type="text" name="lastname" id="lastname-input" className='form-control' required/>
          </div>
          <div className="input-group">
            <label htmlFor="date-input">Fecha</label>
            <input type="date" name="date" id="date-input" className='form-control' required/>
          </div>
          <div className="input-group">
            <label htmlFor="email-input">Correo electrónico</label>
            <input type="email" name="email" id="email-input" className='form-control' required/>
          </div>
          <div className="input-group">
            <label htmlFor="phone-input">Teléfono</label>
            <input type="tel" name="phone" id="phone-input" className='form-control' required/>
          </div>
          <div className="input-group">
            <label htmlFor="username-input" className='form-label'>Usuario</label>
            <input type="text" name="username" id="username-input" className='form-control' required/>
          </div>
          <div className="input-group">
            <label htmlFor="password-input">Contraseña</label>
            <input type="password" name="password" id="password-input" className='form-control' required/>
          </div>
          <input type="submit" value="Registrarme"/>
        </form>
      </section>
    </>
  );
}
