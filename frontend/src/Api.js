export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

export function getAuthToken() {
  return localStorage.getItem("scentology_token") || "";
}

export function setAuthSession(token, user) {
  localStorage.setItem("scentology_token", token);
  if (user) {
    localStorage.setItem("scentology_user", JSON.stringify(user));
  }
}

export function clearAuthSession() {
  localStorage.removeItem("scentology_token");
  localStorage.removeItem("scentology_user");
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}