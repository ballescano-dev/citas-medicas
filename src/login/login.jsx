import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as apiService from '../services/api-service'
import './login.css';

export default function Login({ registeredUser, onAuthenticated }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const formData = {
      username: event.currentTarget.elements.username.value.trim(),
      password: event.currentTarget.elements.password.value
    };

    try {
      const response = await apiService.login(formData);
      if (!response.access_token) {
        throw new Error('La respuesta de inicio de sesión no incluye un token.');
      }
      localStorage.setItem('access_token', response.access_token);

      const isRegisteredUser = registeredUser?.username?.toLowerCase() === formData.username.toLowerCase();
      const profile = isRegisteredUser
        ? registeredUser
        : await apiService.getMyProfile();
      onAuthenticated(profile.user ?? profile);
      navigate('/my-profile');
    } catch (error) {
      console.error(error);
      setError('No se pudo iniciar sesión o cargar el perfil. Comprueba tus datos e inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <section className="col-12">
        <form action="" method="post" className="vstack gap-3" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username-input" className="form-label mb-1">Usuario</label>
            <input
              type="text"
              name="username"
              id="username-input"
              className="form-control"
              defaultValue={registeredUser?.username ?? ''}
              required
            />
          </div>
          <div>
            <label htmlFor="password-input" className="form-label mb-1">Contraseña</label>
            <input type="password" name="password" id="password-input" className="form-control" required/>
          </div>
          {error && <p className="alert alert-danger mb-0" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
            {isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
          </button>
        </form>
        {/* <p>¿No tienes cuenta? Regístrate <Link to="/register">aquí</Link>.</p> */}
      </section>
    </>
  );
}
