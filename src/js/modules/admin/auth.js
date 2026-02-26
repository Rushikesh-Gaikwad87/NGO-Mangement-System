import { storageKeys } from '../../data/mockData.js';

export const adminDemoUser = {
  email: 'admin@ngonexus.com',
  password: 'admin123',
  name: 'Platform Admin'
};

export function getAdminSession() {
  try {
    const raw = localStorage.getItem(storageKeys.adminSession);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAdminLoggedIn() {
  return Boolean(getAdminSession()?.loggedIn);
}

export function loginAdmin(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== adminDemoUser.email || password !== adminDemoUser.password) {
    return { ok: false, message: 'Invalid admin credentials' };
  }

  const session = {
    loggedIn: true,
    email: adminDemoUser.email,
    name: adminDemoUser.name,
    loggedAt: new Date().toISOString()
  };
  localStorage.setItem(storageKeys.adminSession, JSON.stringify(session));
  return { ok: true, session };
}

export function logoutAdmin() {
  localStorage.removeItem(storageKeys.adminSession);
}
