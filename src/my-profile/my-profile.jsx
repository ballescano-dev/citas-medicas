import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as apiService from '../services/api-service.js';
import './my-profile.css';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function toDateKey(value) {
  if (typeof value !== 'string') return '';
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
}

function formatDate(date) {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

function appointmentDescription(appointment) {
  if (typeof appointment === 'string') return appointment;
  if (!appointment || typeof appointment !== 'object') return 'Cita médica';

  const center = typeof appointment.center === 'string'
    ? appointment.center
    : appointment.center?.name;
  const time = appointment.time ?? appointment.hour;
  return [center, time].filter(Boolean).join(' · ') || 'Cita médica';
}

export default function MyProfile({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState('');
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });

  useEffect(() => {
    if (!user) return undefined;

    let active = true;
    apiService.getMyDates()
      .then((response) => {
        const dates = Array.isArray(response)
          ? response
          : response?.dates ?? response?.appointments;
        if (!Array.isArray(dates)) {
          throw new Error('La respuesta de citas no tiene un formato válido.');
        }
        if (active) setAppointments(dates);
      })
      .catch((loadError) => {
        console.error(loadError);
        if (active) setError('No se pudieron cargar tus citas. Inténtalo más tarde.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const appointmentsByDate = useMemo(() => {
    return appointments.reduce((grouped, appointment) => {
      const key = toDateKey(typeof appointment === 'string' ? appointment : appointment?.date);
      if (key) grouped[key] = [...(grouped[key] ?? []), appointment];
      return grouped;
    }, {});
  }, [appointments]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const firstCell = new Date(firstDay);
    firstCell.setDate(firstCell.getDate() - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(firstCell);
      date.setDate(firstCell.getDate() + index);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return {
        date,
        key,
        inMonth: date.getMonth() === visibleMonth.getMonth(),
        appointments: appointmentsByDate[key] ?? []
      };
    });
  }, [appointmentsByDate, visibleMonth]);

  const selectedAppointments = appointmentsByDate[selectedDate] ?? [];
  const monthLabel = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric'
  }).format(visibleMonth);

  function changeMonth(offset) {
    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + offset, 1));
  }

  if (!user) {
    return (
      <main className="profile-page">
        <section className="profile-empty surface-bright">
          <h1>Mi perfil</h1>
          <p>Regístrate para consultar tu perfil y tus citas.</p>
          <Link className="profile-link" to="/">Ir al registro</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <header className="profile-heading">
        <div>
          <p className="profile-eyebrow">Madrid te cuida</p>
          <h1>Mi perfil</h1>
        </div>
        <Link className="profile-link" to="/">Volver al inicio</Link>
      </header>

      <section className="profile-card surface-bright" aria-labelledby="profile-name">
        <div className="profile-avatar" aria-hidden="true">
          {(user.name?.[0] ?? user.username?.[0] ?? '?').toUpperCase()}
        </div>
        <div className="profile-details">
          <p className="profile-eyebrow">Datos personales</p>
          <h2 id="profile-name">{[user.name, user.lastname].filter(Boolean).join(' ') || user.username}</h2>
          <dl>
            <div><dt>Usuario</dt><dd>{user.username}</dd></div>
            <div><dt>Correo electrónico</dt><dd>{user.email}</dd></div>
            <div><dt>Teléfono</dt><dd>{user.phone}</dd></div>
            <div><dt>Fecha de nacimiento</dt><dd>{user.date}</dd></div>
          </dl>
        </div>
      </section>

      <section className="appointments-section" aria-labelledby="appointments-title">
        <div className="appointments-heading">
          <div>
            <p className="profile-eyebrow">Tu agenda</p>
            <h2 id="appointments-title">Calendario de citas</h2>
          </div>
          <span className="appointment-count">
            {appointments.length} {appointments.length === 1 ? 'cita' : 'citas'}
          </span>
        </div>

        <div className="calendar surface-bright">
          <div className="calendar-toolbar">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Mes anterior">‹</button>
            <h3>{monthLabel}</h3>
            <button type="button" onClick={() => changeMonth(1)} aria-label="Mes siguiente">›</button>
          </div>
          <div className="calendar-grid" role="grid" aria-label={`Calendario de ${monthLabel}`}>
            {WEEKDAYS.map((day) => (
              <div className="calendar-weekday" role="columnheader" key={day}>{day}</div>
            ))}
            {calendarDays.map(({ date, key, inMonth, appointments: dayAppointments }) => (
              <button
                type="button"
                role="gridcell"
                key={key}
                className={[
                  'calendar-day',
                  !inMonth && 'calendar-day--outside',
                  key === selectedDate && 'calendar-day--selected',
                  dayAppointments.length > 0 && 'calendar-day--has-appointments'
                ].filter(Boolean).join(' ')}
                aria-label={`${date.getDate()} ${formatDate(date)}${dayAppointments.length ? `, ${dayAppointments.length} citas` : ''}`}
                aria-pressed={key === selectedDate}
                onClick={() => setSelectedDate(key)}
              >
                <span>{date.getDate()}</span>
                {dayAppointments.length > 0 && <span className="calendar-dot" aria-hidden="true" />}
              </button>
            ))}
          </div>
          {loading && <p className="calendar-status" role="status">Cargando tus citas…</p>}
          {error && <p className="calendar-error" role="alert">{error}</p>}
        </div>

        <div className="selected-appointments surface-bright">
          <h3>Citas del {formatDate(new Date(`${selectedDate}T12:00:00`))}</h3>
          {!loading && selectedAppointments.length === 0 && (
            <p>No tienes citas para este día.</p>
          )}
          {selectedAppointments.map((appointment, index) => (
            <article className="appointment-item" key={`${selectedDate}-${index}`}>
              <span className="appointment-marker" aria-hidden="true" />
              <div>
                <strong>{appointmentDescription(appointment)}</strong>
                {appointment?.date && <p>{appointment.date}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}