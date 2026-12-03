import { useState } from 'react';
import Login from '../login/login';
import Register from '../register/register';
import './home.css';
import { Link } from 'react-router-dom';

export default function Home() {
  const [modo, setModo] = useState('login');
  return (
    <>
      <header>
        <div className="container-fluid primary-container">
          <div className="row">
            <div className="col-6">
              <h2>Madrid te cuida</h2>
            </div>
            <div className="col-6">
              <nav class="navbar bg-body-tertiary">
              <form class="container-fluid justify-content-center">
                <Link to='/' class="btn btn-outline-success me-2" type="button">Inicio</Link>
                <Link to='/my-profile' class="btn btn-outline-success me-2" type="button">Mi carpeta de salud</Link>
                {/* <button class="btn btn-outline-success me-2" type="button">Inicio</button>
                <button class="btn btn-sm btn-outline-secondary" type="button">Smaller button</button> */}
              </form>
            </nav>
            </div>
          </div>
        </div>
      </header>
      <div id='auth'>
        <section className='primary-container'>
          <div className='d-flex gap-2 mb-4'>
            <button type='button' onClick={() => setModo('login')}>
              Iniciar sesión
            </button>
            <button type='button' onClick={() => setModo('register')}>
              Registrarse
            </button>
          </div>
          {modo === 'login' ? <Login /> : <Register />}
        </section>
      </div>
    </>
  );
}
