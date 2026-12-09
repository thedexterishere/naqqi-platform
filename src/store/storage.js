const STORAGE_KEYS = {
  ORDERS: "naqqi_orders_v1",
  USERS: "naqqi_users_v1",
  CURRENT_USER: "naqqi_current_user_v1",
  POINTS: "naqqi_green_points_v1",
};

export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
  } catch {
    return [];
  }
}

export function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || "null");
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  } else {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  }
}

export function registerClient({ fullName, phone, password, municipality, addressNote }) {
  const users = getUsers();
  const cleanPhone = phone.trim();
  const exists = users.find((u) => u.phone === cleanPhone);
  if (exists) {
    return { ok: false, error: "رقم الهاتف مسجل مسبقاً. جرّب تسجيل الدخول." };
  }
  const newUser = {
    id: "USR-" + Date.now().toString().slice(-6),
    fullName: fullName.trim(),
    phone: cleanPhone,
    password,
    municipality,
    addressNote: (addressNote || "").trim(),
    role: "client",
    createdAt: new Date().toISOString(),
  };
  saveUsers([...users, newUser]);
  setCurrentUser(newUser);
  return { ok: true, user: newUser };
}

export function loginClient({ phone, password }) {
  const users = getUsers();
  const cleanPhone = phone.trim();
  const user = users.find((u) => u.phone === cleanPhone && u.password === password);
  if (!user) {
    return { ok: false, error: "رقم الهاتف أو كلمة المرور غير صحيحة." };
  }
  setCurrentUser(user);
  return { ok: true, user };
}

export function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || "[]");
  } catch {
    return [];
  }
}

export function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

export function getGreenPoints() {
  try {
    return Number(localStorage.getItem(STORAGE_KEYS.POINTS) || "120");
  } catch {
    return 120;
  }
}

export function setGreenPoints(points) {
  localStorage.setItem(STORAGE_KEYS.POINTS, String(points));
}

export function buildGoogleMapsUrl(lat, lng) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function buildGoogleMapsDirectionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}
