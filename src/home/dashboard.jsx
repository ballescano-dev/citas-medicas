import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as apiService from '../services/api-service.js';
import './dashboard.css';

const MENU = [
  { id: 'booking', title: 'Pedir cita', description: 'Consulta disponibilidad y reserva una cita.' },
  { id: 'available', title: 'Fechas disponibles', description: 'Consulta las fechas disponibles para atención.' },
  { id: 'appointments', title: 'Mis citas', description: 'Consulta o cancela tus próximas citas.' },
  { id: 'centers', title: 'Centros de salud', description: 'Consulta los centros y sus datos de contacto.' },
];

const COLLECTION_KEYS = ['centers', 'dates', 'appointments', 'results', 'data'];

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
    item.email
  ].filter(Boolean).join(' · ');
}

function formatDay(day) {
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  return isoDate ? `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}` : day;
}

function formatApiDate(value) {
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(value);
  if (!isoDate) return value;
  const suffix = isoDate[4].replace('T', ' ').trim();
  return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}${suffix ? ` ${suffix}` : ''}`;
}

function dateForBooking(slot, day) {
  const slotDate = typeof slot === 'string'
    ? slot
    : slot?.date ?? slot?.datetime ?? slot?.dateTime;
  const time = typeof slot === 'string' && slot.includes(':')
    ? slot
    : slot?.time ?? slot?.hour;

  if (slotDate && slotDate !== time) {
    const formattedDate = formatApiDate(slotDate);
    return time ? `${formattedDate} ${time}` : formattedDate;
  }
  return time ? `${formatDay(day)} ${time}` : formatDay(day);
}

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState('');
  const [items, setItems] = useState([]);
  const [centers, setCenters] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function showPanel(panel) {
    setActivePanel(panel);
    setError('');
    setNotice('');
    setItems([]);
    setSlots([]);
    setLoading(true);

    try {
      if (panel === 'booking') {
        setCenters(toItems(await apiService.getAllCenters()));
      } else if (panel === 'available') {
        setItems(toItems(await apiService.getActiveDates()));
      } else if (panel === 'appointments') {
        setItems(toItems(await apiService.getMyDates()));
      } else if (panel === 'centers') {
        setItems(toItems(await apiService.getAllCenters()));
      } else if (panel === 'profile') {
        const profile = await apiService.getMyProfile();
        setItems(toItems(profile?.user ?? profile));
      }
    } catch (loadError) {
      console.error(loadError);
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los datos.');
    } finally {
      setLoading(false);
    }
  }

  async function searchAvailability(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSlots([]);
    setLoading(true);
    try {
      setSlots(toItems(await apiService.getDatesByDay(selectedDay)));
    } catch (loadError) {
      console.error(loadError);
      setError(loadError instanceof Error ? loadError.message : 'No se pudo consultar la disponibilidad.');
    } finally {
      setLoading(false);
    }
  }

  async function bookSlot(slot) {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await apiService.createDate({
        centerName: selectedCenter,
        date: dateForBooking(slot, selectedDay)
      });
      setNotice('La solicitud de cita se ha enviado correctamente.');
      setItems(toItems(await apiService.getMyDates()));
      setActivePanel('appointments');
    } catch (bookingError) {
      console.error(bookingError);
      setError(bookingError instanceof Error ? bookingError.message : 'No se pudo solicitar la cita.');
    } finally {
      setLoading(false);
    }
  }

  async function cancelAppointment(appointment) {
    const center = centerName(appointment);
    if (!center || !appointment?.date) {
      setError('No se pudo identificar el centro y la fecha de esta cita para cancelarla.');
      return;
    }

    setError('');
    setNotice('');
    setLoading(true);
    try {
      await apiService.deleteDate({ centerName: center, date: appointment.date });
      setNotice('La cita se ha cancelado.');
      setItems(toItems(await apiService.getMyDates()));
    } catch (cancelError) {
      console.error(cancelError);
      setError(cancelError instanceof Error ? cancelError.message : 'No se pudo cancelar la cita.');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('access_token');
    onLogout();
    navigate('/login');
  }

  return (
    <div className="dashboard-page min-vh-100 bg-body-tertiary">
      <header className="navbar bg-white border-bottom">
        <div className="container">
          <Link className="navbar-brand dashboard-brand fw-bold" to="/home">Madrid te cuida</Link>
          <div className="d-flex align-items-center gap-3">
            <Link className="nav-link" to="/my-profile">Mi perfil</Link>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={logout}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="container py-5">
        <div className="mb-4">
          <p className="dashboard-eyebrow mb-1">Área personal</p>
          <h1 className="display-6 fw-bold mb-2">
            Hola, {user?.name ? user.name : user?.username ? user.username : ''}
          </h1>
          <p className="text-body-secondary mb-0">¿Qué necesitas gestionar hoy?</p>
        </div>

        <section className="row g-3 g-lg-4" aria-label="Servicios disponibles">
          {MENU.map((item) => (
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
          <div className="col-12 col-sm-6 col-lg-4">
            <Link className="dashboard-menu-card card h-100 w-100 text-start text-decoration-none" to="/my-profile">
              <span className="h5 fw-bold mb-2">Mi calendario</span>
              <span className="text-body-secondary">Revisa tus citas en el calendario personal.</span>
            </Link>
          </div>
        </section>

        {activePanel && (
          <section className="dashboard-panel card border-0 shadow-sm mt-4" aria-live="polite">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <p className="dashboard-eyebrow mb-1">Gestión de servicios</p>
                  <h2 className="h4 fw-bold mb-0">{MENU.find((item) => item.id === activePanel)?.title}</h2>
                </div>
                <button type="button" className="btn-close" aria-label="Cerrar panel" onClick={() => setActivePanel('')} />
              </div>

              {error && <p className="alert alert-danger" role="alert">{error}</p>}
              {notice && <p className="alert alert-success" role="status">{notice}</p>}
              {loading && <p className="text-body-secondary" role="status">Cargando…</p>}

              {activePanel === 'booking' && !loading && (
                <div className="booking-form">
                  <form className="row g-3 align-items-end" onSubmit={searchAvailability}>
                    <div className="col-12 col-md-6">
                      <label className="form-label" htmlFor="booking-center">Centro</label>
                      <select
                        id="booking-center"
                        className="form-select"
                        value={selectedCenter}
                        onChange={(event) => setSelectedCenter(event.target.value)}
                        required
                      >
                        <option value="" disabled>Selecciona un centro</option>
                        {centers.map((center, index) => {
                          const name = centerName(center) || `Centro ${index + 1}`;
                          return <option key={`${name}-${index}`} value={name}>{name}</option>;
                        })}
                      </select>
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label" htmlFor="booking-day">Día</label>
                      <input
                        id="booking-day"
                        className="form-control"
                        type="date"
                        value={selectedDay}
                        onChange={(event) => setSelectedDay(event.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-2 d-grid">
                      <button className="btn btn-primary" type="submit" disabled={!centers.length}>
                        Buscar
                      </button>
                    </div>
                  </form>

                  {slots.length > 0 && (
                    <div className="mt-4">
                      <h3 className="h6 fw-bold">Horarios disponibles</h3>
                      <div className="list-group">
                        {slots.map((slot, index) => (
                          <div className="list-group-item d-flex justify-content-between align-items-center gap-3" key={index}>
                            <span>{itemTitle(slot, `Horario ${index + 1}`)}{itemDetails(slot) ? ` · ${itemDetails(slot)}` : ''}</span>
                            <button
                              className="btn btn-primary btn-sm flex-shrink-0"
                              type="button"
                              disabled={loading}
                              onClick={() => bookSlot(slot)}
                            >
                              Reservar
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {!loading && selectedDay && slots.length === 0 && !error && (
                    <p className="text-body-secondary mt-3 mb-0">No se han encontrado horarios para ese día.</p>
                  )}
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
