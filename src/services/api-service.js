import { TOKEN } from '../config.js';

const API_BASE = 'http://localhost:5001/';

// **** CENTERS ****
export async function getAllCenters() {
  const response = await fetch(`${API_BASE}centers`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

export async function createNewCenter(data) {
  const response = await fetch(`${API_BASE}centers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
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
export async function getActiveDates() {
  const response = await fetch(`${API_BASE}dates`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

export async function createDate(data) {
  const response = await fetch(`${API_BASE}centers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      'address': data.address,
      'name': data.name,
      'phone': data.phone
    })
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return response.status === 200;
}

export async function deleteDate(data) {
  const response = await fetch(`${API_BASE}date/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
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
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      'day': day
    })
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

export async function getMyDates() {
  const response = await fetch(`${API_BASE}date/getByUser`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
  return await response.json();
}

// **** PROFILE ****
export async function getMyProfile() {
  const response = await fetch(`${API_BASE}profile`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    }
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
      'date': data.date,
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
