import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as apiService from '../services/api-service.js';
import './dashboard.css';

const MENU = [
  { id: 'booking', title: 'Pedir cita', description: 'Consulta disponibilidad y reserva una cita.' },
  { id: 'available', title: 'Fechas disponibles', description: 'Consulta las fechas disponibles para atención.' },
  { id: 'appointments', title: 'Mis citas', description: 'Consulta o cancela tus próximas citas.' },
];

const DOCTOR_MENU = [
  { id: 'all-appointments', title: 'Todas las citas', description: 'Consulta las citas registradas y el paciente asociado.' },
  { id: 'new-center', title: 'Agregar centro', description: 'Registra un nuevo centro de salud.' },
  { id: 'centers', title: 'Centros de salud', description: 'Consulta los centros y sus datos de contacto.' },
];

const COLLECTION_KEYS = [
  'centers',
  'dates',
  'appointments',
  'results',
  'data',
  'hours',
  'slots',
  'activeDates',
  'active_dates',
  'availableDates',
  'availableHours',
  'available_hours'
];

function toItems(response) {
  if (Array.isArray(response)) return response;
  for (const key of COLLECTION_KEYS) {
    if (Array.isArray(response?.[key])) return response[key];
  }
  return response && typeof response === 'object' ? [response] : [];
}

function centerName(item) {
  if (typeof item === 'string') return item;
  if (!item || typeof item !== 'object') return '';
  const center = item.center;
  return item.centerName
    ?? item.center_name
    ?? (typeof center === 'string' ? center : center?.name)
    ?? item.name
    ?? '';
}

function itemTitle(item, fallback) {
  if (typeof item === 'string') return item;
  if (!item || typeof item !== 'object') return fallback;
  return item.name
    ?? item.centerName
    ?? item.center_name
    ?? (typeof item.center === 'string' ? item.center : item.center?.name)
    ?? item.date
    ?? item.day
    ?? fallback;
}

function itemDetails(item) {
  if (!item || typeof item !== 'object') return '';
  return [
    item.address,
    item.phone,
    item.date,
    item.time ?? item.hour,
    item.email,
    item.username
  ].filter(Boolean).join(' · ');
}

function formatApiDate(value) {
  const dateTime = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!dateTime) throw new Error('Selecciona una fecha y hora válidas.');
  if (dateTime[5] !== '00') throw new Error('La API solo admite citas en horas en punto.');
  return `${dateTime[3]}/${dateTime[2]}/${dateTime[1]} ${dateTime[4]}:00:00`;
}

function getLocalDateTimeValue(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:00:00`;
}

function getNextAppointmentHour() {
  const nextHour = new Date();
  nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
  return getLocalDateTimeValue(nextHour);
}

function normalizeAppointmentDateTime(value) {
  const dateTime = /^(\d{4}-\d{2}-\d{2}T\d{2}):\d{2}$/.exec(value);
  return dateTime ? `${dateTime[1]}:00` : value;
}

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('patient');
  const [activePanel, setActivePanel] = useState('');
  const [items, setItems] = useState([]);
  const [centers, setCenters] = useState([]);
  const [minimumAppointmentDateTime, setMinimumAppointmentDateTime] = useState(getNextAppointmentHour);
  const [appointmentDateTime, setAppointmentDateTime] = useState(getNextAppointmentHour);
  const [loading, setLoading] = useState(false);
  const menu = viewMode === 'doctor' ? DOCTOR_MENU : MENU;

  function changeView(mode) {
    toast.dismiss();
    setViewMode(mode);
    setActivePanel('');
  }

  async function showPanel(panel) {
    toast.dismiss();
    setActivePanel(panel);
    setItems([]);
    setLoading(true);

    try {
      if (panel === 'booking') {
        const nextAppointmentHour = getNextAppointmentHour();
        setMinimumAppointmentDateTime(nextAppointmentHour);
        setAppointmentDateTime(nextAppointmentHour);
        const centerResponse = await apiService.getAllCenters();
        setCenters(toItems(centerResponse));
      } else if (panel === 'available') {
        setItems(toItems(await apiService.getActiveDates()));
      } else if (panel === 'appointments') {
        setItems(toItems(await apiService.getMyDates()));
      } else if (panel === 'all-appointments') {
        setItems(toItems(await apiService.getAllAppointments()));
      } else if (panel === 'centers') {
        setItems(toItems(await apiService.getAllCenters()));
      } else if (panel === 'profile') {
        const profile = await apiService.getMyProfile();
        setItems(toItems(profile?.user ?? profile));
      }
    } catch (loadError) {
      console.error(loadError);
      toast.error(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los datos.');
    } finally {
      setLoading(false);
    }
  }

  async function createCenter(event) {
    event.preventDefault();
    const form = event.currentTarget;
    toast.dismiss();
    setLoading(true);

    try {
      const response = await apiService.createNewCenter({
        name: form.elements.name.value.trim(),
        address: form.elements.address.value.trim(),
        phone: form.elements.phone.value.trim()
      });
      toast.success(response?.msg ?? 'El centro se ha creado correctamente.');
      form.reset();
    } catch (createError) {
      console.error(createError);
      toast.error(createError instanceof Error ? createError.message : 'No se pudo crear el centro.');
    } finally {
      setLoading(false);
    }
  }

  async function createAppointment(event) {
    event.preventDefault();
    const form = event.currentTarget;
    toast.dismiss();
    setLoading(true);
    try {
      await apiService.createDate({
        centerName: form.elements.center.value,
        date: formatApiDate(form.elements.date.value)
      });
      toast.success('La cita se ha creado correctamente.');
      form.reset();
      const nextAppointmentHour = getNextAppointmentHour();
      setMinimumAppointmentDateTime(nextAppointmentHour);
      setAppointmentDateTime(nextAppointmentHour);
    } catch (bookingError) {
      console.error(bookingError);
      toast.error(bookingError instanceof Error ? bookingError.message : 'No se pudo crear la cita.');
    } finally {
      setLoading(false);
    }
  }

  async function cancelAppointment(appointment) {
    toast.dismiss();
    const center = centerName(appointment);
    if (!center || !appointment?.date) {
      toast.error('No se pudo identificar el centro y la fecha de esta cita para cancelarla.');
      return;
    }

    setLoading(true);
    try {
      await apiService.deleteDate({ centerName: center, date: appointment.date });
      toast.success('La cita se ha cancelado.');
      setItems(toItems(await apiService.getMyDates()));
    } catch (cancelError) {
      console.error(cancelError);
      toast.error(cancelError instanceof Error ? cancelError.message : 'No se pudo cancelar la cita.');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    toast.info('Has cerrado sesión.');
    localStorage.removeItem('access_token');
    onLogout();
    navigate('/login');
  }

  return (
    <div className="dashboard-page min-vh-100 bg-body-tertiary">
      <header className="navbar bg-white border-bottom">
        <div className="container">
          <Link className="navbar-brand dashboard-brand fw-bold" to="/home">Madrid te cuida</Link>
          <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 gap-md-3">
            <div className="btn-group btn-group-sm" role="group" aria-label="Cambiar vista">
              <button
                type="button"
                className={`btn ${viewMode === 'patient' ? 'btn-primary' : 'btn-outline-primary'}`}
                aria-pressed={viewMode === 'patient'}
                onClick={() => changeView('patient')}
              >
                Paciente
              </button>
              <button
                type="button"
                className={`btn ${viewMode === 'doctor' ? 'btn-primary' : 'btn-outline-primary'}`}
                aria-pressed={viewMode === 'doctor'}
                onClick={() => changeView('doctor')}
              >
                Médico
              </button>
            </div>
            <Link className="nav-link" to="/my-profile">Mi perfil</Link>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={logout}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="container py-5">
        <div className="mb-4">
          <p className="dashboard-eyebrow mb-1">
            {viewMode === 'doctor' ? 'Gestión médica' : 'Área personal'}
          </p>
          <h1 className="display-6 fw-bold mb-2">
            {viewMode === 'doctor' ? 'Panel médico' : `Hola, ${user?.name ?? user?.username ?? ''}`}
          </h1>
          <p className="text-body-secondary mb-0">
            {viewMode === 'doctor' ? `Sesión de ${user?.name ?? user?.username ?? 'usuario'}` : '¿Qué necesitas gestionar hoy?'}
          </p>
        </div>

        <section className="row g-3 g-lg-4" aria-label={viewMode === 'doctor' ? 'Gestión médica' : 'Servicios disponibles'}>
          {menu.map((item) => (
            <div className="col-12 col-sm-6 col-lg-4" key={item.id}>
              <button
                type="button"
                className={`dashboard-menu-card card h-100 w-100 text-start ${activePanel === item.id ? 'dashboard-menu-card--active' : ''}`}
                onClick={() => showPanel(item.id)}
              >
                <span className="h5 fw-bold mb-2">{item.title}</span>
                <span className="text-body-secondary">{item.description}</span>
              </button>
            </div>
          ))}
          {viewMode === 'patient' && <div className="col-12 col-sm-6 col-lg-4">
            <Link className="dashboard-menu-card card h-100 w-100 text-start text-decoration-none" to="/my-profile">
              <span className="h5 fw-bold mb-2">Mi calendario</span>
              <span className="text-body-secondary">Revisa tus citas en el calendario personal.</span>
            </Link>
          </div>}
        </section>

        {activePanel && (
          <section className="dashboard-panel card border-0 shadow-sm mt-4" aria-live="polite">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <p className="dashboard-eyebrow mb-1">Gestión de servicios</p>
                  <h2 className="h4 fw-bold mb-0">{menu.find((item) => item.id === activePanel)?.title}</h2>
                </div>
                <button type="button" className="btn-close" aria-label="Cerrar panel" onClick={() => setActivePanel('')} />
              </div>

              {loading && <p className="text-body-secondary" role="status">Cargando…</p>}

              {activePanel === 'booking' && !loading && (
                <div className="booking-form">
                  <form className="row g-3 align-items-end" onSubmit={createAppointment}>
                    <div className="col-12 col-md-5">
                      <label className="form-label" htmlFor="booking-center">Centro</label>
                      <select
                        id="booking-center"
                        className="form-select"
                        name="center"
                        required
                      >
                        <option value="" disabled>Selecciona un centro</option>
                        {centers.map((center, index) => {
                          const name = centerName(center) || `Centro ${index + 1}`;
                          return <option key={`${name}-${index}`} value={name}>{name}</option>;
                        })}
                      </select>
                    </div>
                    <div className="col-12 col-md-5">
                      <label className="form-label" htmlFor="booking-datetime">Fecha y hora</label>
                      <input
                        id="booking-datetime"
                        className="form-control"
                        name="date"
                        type="datetime-local"
                        min={minimumAppointmentDateTime}
                        step="3600"
                        value={appointmentDateTime}
                        onChange={(event) => setAppointmentDateTime(
                          normalizeAppointmentDateTime(event.target.value)
                        )}
                        required
                      />
                      <div className="form-text">Selecciona una hora en punto.</div>
                    </div>
                    <div className="col-12 col-md-2 d-grid">
                      <button className="btn btn-primary" type="submit" disabled={loading || !centers.length}>
                        Crear
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activePanel === 'appointments' && !loading && (
                <DataList
                  items={items}
                  empty="No tienes citas registradas."
                  renderAction={(appointment) => (
                    <button
                      className="btn btn-outline-danger btn-sm"
                      type="button"
                      onClick={() => cancelAppointment(appointment)}
                    >
                      Cancelar
                    </button>
                  )}
                />
              )}

              {activePanel === 'all-appointments' && !loading && (
                <DataList
                  items={items}
                  empty="No hay citas registradas."
                />
              )}

              {activePanel === 'new-center' && !loading && (
                <form className="row g-3" onSubmit={createCenter}>
                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="center-name">Nombre del centro</label>
                    <input className="form-control" id="center-name" name="name" required />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label" htmlFor="center-phone">Teléfono</label>
                    <input className="form-control" id="center-phone" name="phone" type="tel" required />
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="center-address">Dirección</label>
                    <input className="form-control" id="center-address" name="address" required />
                  </div>
                  <div className="col-12">
                    <button className="btn btn-primary" type="submit" disabled={loading}>
                      Crear centro
                    </button>
                  </div>
                </form>
              )}

              {['available', 'centers', 'profile'].includes(activePanel) && !loading && (
                <DataList
                  items={items}
                  empty="No hay información disponible."
                  profile={activePanel === 'profile'}
                />
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function DataList({ items, empty, renderAction, profile = false }) {
  if (!items.length) return <p className="text-body-secondary mb-0">{empty}</p>;

  return (
    <div className="list-group list-group-flush">
      {items.map((item, index) => (
        <div className="list-group-item px-0 d-flex justify-content-between align-items-center gap-3" key={index}>
          <div>
            <h3 className="h6 fw-bold mb-1">{itemTitle(item, profile ? 'Perfil' : `Resultado ${index + 1}`)}</h3>
            <p className="text-body-secondary small mb-0">
              {itemDetails(item) || (typeof item === 'object' ? Object.entries(item)
                .filter(([key, value]) => key !== 'password' && typeof value !== 'object' && value)
                .map(([key, value]) => `${key}: ${value}`)
                .join(' · ') : '')}
            </p>
          </div>
          {renderAction?.(item)}
        </div>
      ))}
    </div>
  );
}
