const USER_SERVICE_URL =
  import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:3002';

async function request(path, options) {
  let response;
  try {
    response = await fetch(USER_SERVICE_URL + path, options);
  } catch (err) {
    throw new Error('A felhasználó-szolgáltatás jelenleg nem üzemel.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Ismeretlen hiba történt.');
    error.status = response.status; // e.g. 401 = the token is not valid
    throw error;
  }
  return data;
}

export function register(username, password) {
  return request('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, password: password }),
  });
}

export function login(username, password) {
  return request('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, password: password }),
  });
}

export function getMe(token) {
  return request('/api/me', {
    headers: { Authorization: 'Bearer ' + token },
  });
}

export function getStats(username) {
  return request('/api/stats/' + encodeURIComponent(username));
}

export function getLeaderboard() {
  return request('/api/leaderboard');
}
