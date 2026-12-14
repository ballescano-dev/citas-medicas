import Login from '../login/login';
import Register from '../register/register';
import './home.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Home({ registeredUser, onRegistered, onAuthenticated }) {
  const location = useLocation();
  const navigate = useNavigate();
  const modo = location.pathname === '/register' ? 'register' : 'login';

  return (
    <div className="home-page d-flex min-vh-100 flex-column bg-body-tertiary">
      <header className="navbar bg-white border-bottom">
        <div className="container">
          <Link className="navbar-brand home-brand fw-bold" to="/login">Madrid te cuida</Link>
          <nav className="navbar-nav flex-row gap-3" aria-label="Navegación principal">
            <Link className="nav-link" to="/login">Inicio</Link>
            <Link className="nav-link" to="/my-profile">Mi carpeta de salud</Link>
          </nav>
        </div>
      </header>

      <main className="container d-flex flex-grow-1 align-items-center justify-content-center py-5" id="auth">
        <div className="row justify-content-center w-100">
          <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">
            <section className="card border-0 rounded-4 shadow-sm home-auth">
              <div className="card-body p-4 p-md-5">
                <div className="text-center mb-4">
                  <h1 className="h2 fw-bold mt-3">Bienvenido/a</h1>
                  <p className="text-body-secondary mb-0">
                    Accede a tu espacio personal para gestionar tu salud y tus citas.
                  </p>
                </div>

                <div className="btn-group w-100 mb-4" role="group" aria-label="Acceso">
                  <button
                    type="button"
                    className={`btn ${modo === 'login' ? 'btn-primary' : 'btn-outline-primary'}`}
                    aria-pressed={modo === 'login'}
                    onClick={() => navigate('/login')}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    className={`btn ${modo === 'register' ? 'btn-primary' : 'btn-outline-primary'}`}
                    aria-pressed={modo === 'register'}
                    onClick={() => navigate('/register')}
                  >
                    Registrarse
                  </button>
                </div>

                {modo === 'login'
                  ? <Login registeredUser={registeredUser} onAuthenticated={onAuthenticated} />
                  : <Register onRegistered={onRegistered} />}
                  <small>Los campos marcados con * son obligatorios</small>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
