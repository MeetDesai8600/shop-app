// Base URL - since backend serves the frontend statically, same-origin works.
const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("token");
}
function getUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}
function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
function logout() {
  clearSession();
  window.location.href = "index.html";
}
function requireAuth(role) {
  const user = getUser();
  const token = getToken();
  if (!token || !user) {
    window.location.href = "index.html";
    return null;
  }
  if (role && user.role !== role) {
    // wrong role trying to access this page
    window.location.href = user.role === "admin" ? "admin.html" : "products.html";
    return null;
  }
  return user;
}

// Generic fetch wrapper that attaches JWT and handles JSON
async function apiFetch(path, options = {}) {
  const headers = Object.assign(
    { "Content-Type": "application/json" },
    options.headers || {}
  );
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}
