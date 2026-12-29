const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const apiEndpoints = {
  health: `${API_BASE_URL}/health`,
  bootstrap: `${API_BASE_URL}/bootstrap`,
  auth: {
    login: `${API_BASE_URL}/auth/login`,
    signup: `${API_BASE_URL}/auth/signup`,
    me: `${API_BASE_URL}/auth/me`,
    profile: `${API_BASE_URL}/auth/profile`,
    forgotPassword: `${API_BASE_URL}/auth/forgot-password`,
    resetPassword: `${API_BASE_URL}/auth/reset-password`,
  },
  doctors: `${API_BASE_URL}/doctors`,
  departments: `${API_BASE_URL}/departments`,
  appointments: `${API_BASE_URL}/appointments`,
  notifications: `${API_BASE_URL}/notifications`,
  users: `${API_BASE_URL}/users`,
  contact: `${API_BASE_URL}/contact`,
};

export async function apiRequest(url, options = {}) {
  const token = localStorage.getItem("mediq_auth_token");
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "Request failed" }));
    const err = new Error(error.message || "Something went wrong");
    err.status = response.status;
    throw err;
  }

  return response.json();
}
