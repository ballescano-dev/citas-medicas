import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as apiService from '../services/api-service'
import './register.css';

export default function Register({ onRegistered }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const formData = {
      username: event.target.elements.username.value.trim(),
      password: event.target.elements.password.value.trim(),
      date: event.target.elements.date.value,
      email: event.target.elements.email.value.trim(),
      name: event.target.elements.name.value.trim(),
      lastname: event.target.elements.lastname.value.trim(),
      phone: event.target.elements.phone.value.trim()
    };

    try {
      await apiService.register(formData);
      const profile = {
        username: formData.username,
        date: formData.date,
        email: formData.email,
        name: formData.name,
        lastname: formData.lastname,
        phone: formData.phone
      };
      onRegistered(profile);
      navigate('/login');
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : 'No se pudo completar el registro. Inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <section id="register" className="col-12">
        <form action="#" method="post" className="vstack gap-3" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name-input" className="form-label mb-1">Nombre</label>
            <input type="text" name="name" id="name-input" className="form-control" required/>
          </div>
          <div>
            <label htmlFor="lastname-input" className="form-label mb-1">Apellido</label>
            <input type="text" name="lastname" id="lastname-input" className="form-control" required/>
          </div>
          <div>
            <label htmlFor="date-input" className="form-label mb-1">Fecha</label>
            <input type="date" name="date" id="date-input" className="form-control" required/>
          </div>
          <div>
            <label htmlFor="email-input" className="form-label mb-1">Correo electrónico</label>
            <input type="email" name="email" id="email-input" className="form-control" required/>
          </div>
          <div>
            <label htmlFor="phone-input" className="form-label mb-1">Teléfono</label>
            <input type="tel" name="phone" id="phone-input" className="form-control" required/>
          </div>
          <div>
            <label htmlFor="username-input" className="form-label mb-1">Usuario</label>
            <input type="text" name="username" id="username-input" className="form-control" required/>
          </div>
          <div>
            <label htmlFor="password-input" className="form-label mb-1">Contraseña</label>
            <input type="password" name="password" id="password-input" className="form-control" required/>
          </div>
          {error && <p className="alert alert-danger mb-0" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
            {isSubmitting ? 'Registrando…' : 'Registrarme'}
          </button>
        </form>
      </section>
    </>
  );
}
