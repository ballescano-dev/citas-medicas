const API_BASE = 'http://localhost:5001/';

function getAuthHeaders() {
  const token = localStorage.getItem('access_token');
  if (!token) throw new Error('Inicia sesión para continuar.');

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
}

function formatDateForApi(value) {
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (isoDate) return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}`;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return value;
  throw new Error('Formato de fecha inválido. Usar DD/MM/YYYY.');
}

// **** CENTERS ****
export async function getAllCenters() {
  const response = await fetch(`${API_BASE}centers`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

export async function createNewCenter(data) {
  const response = await fetch(`${API_BASE}centers`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      'address': data.address,
      'name': data.name,
      'phone': data.phone
    })
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

// **** DATES ****
async function getAllDates() {
  const response = await fetch(`${API_BASE}dates`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

export async function getActiveDates() {
  return getAllDates();
}

export async function getAllAppointments() {
  return getAllDates();
}

export async function createDate(data) {
  const response = await fetch(`${API_BASE}date/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      'center': data.centerName,
      'date': data.date
    })
  });
  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try {
      const body = text ? JSON.parse(text) : null;
      message = typeof body === 'object' && body !== null
        ? body.error ?? body.message ?? body.msg ?? text
        : body ?? text;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    throw new Error(message || `Error HTTP: ${response.status} ${response.statusText}`);
  }
  return true;
}

export async function deleteDate(data) {
  const response = await fetch(`${API_BASE}date/delete`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      'center': data.centerName,
      'date': data.date
    })
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return response.status === 200;
}

export async function getDatesByDay(day) {
  const response = await fetch(`${API_BASE}date/getByDay`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      'day': formatDateForApi(day)
    })
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

export async function getMyDates() {
  const response = await fetch(`${API_BASE}date/getByUser`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

// **** PROFILE ****
export async function getMyProfile() {
  const response = await fetch(`${API_BASE}profile`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

// **** LOGIN ****
export async function login(data) {
  const response = await fetch(`${API_BASE}login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      'username': data.username,
      'password': data.password
    })
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

// **** REGISTER ****
export async function register(data) {
  const response = await fetch(`${API_BASE}register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      'username': data.username,
      'password': data.password,
      'date': formatDateForApi(data.date),
      'email': data.email,
      'name': data.name,
      'lastname': data.lastname,
      'phone': data.phone
    })
  });
  const text = await response.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    body = text;
  }

  if (!response.ok) {
    const message = typeof body === 'object' && body !== null
      ? body.error ?? body.message
      : body;
    throw new Error(message || `Error HTTP: ${response.status} ${response.statusText}`);
  }

  return body;
}
