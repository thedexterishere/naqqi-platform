const STORAGE_KEYS = {
  ORDERS: "naqqi_orders_v1",
  USERS: "naqqi_users_v1",
  CURRENT_USER: "naqqi_current_user_v1",
  POINTS: "naqqi_green_points_v1",
};

export function readValue(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // تجاهل أخطاء التخزين في حال امتلاء المساحة أو منع التخزين
  }
}

export function getUsers() {
  return readValue(STORAGE_KEYS.USERS, []);
}

export function saveUsers(users) {
  writeValue(STORAGE_KEYS.USERS, users);
}

export function getCurrentUser() {
  return readValue(STORAGE_KEYS.CURRENT_USER, null);
}

export function setCurrentUser(user) {
  if (!user) {
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } catch {
      // تجاهل الخطأ
    }
  } else {
    writeValue(STORAGE_KEYS.CURRENT_USER, user);
  }
}

export function registerClient({ fullName, phone, password, municipality, addressNote }) {
  const users = getUsers();
  const cleanPhone = (phone || "").trim();
  const exists = users.find((u) => u.phone === cleanPhone);
  if (exists) {
    return { ok: false, error: "رقم الهاتف مسجل مسبقاً. جرّب تسجيل الدخول." };
  }
  const newUser = {
    id: "USR-" + Date.now().toString().slice(-6),
    fullName: (fullName || "").trim(),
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
  const cleanPhone = (phone || "").trim();
  const user = users.find((u) => u.phone === cleanPhone && u.password === password);
  if (!user) {
    return { ok: false, error: "رقم الهاتف أو كلمة المرور غير صحيحة." };
  }
  setCurrentUser(user);
  return { ok: true, user };
}

export function getOrders() {
  return readValue(STORAGE_KEYS.ORDERS, []);
}

export function saveOrders(orders) {
  writeValue(STORAGE_KEYS.ORDERS, orders);
}

export function getGreenPoints() {
  return Number(readValue(STORAGE_KEYS.POINTS, 120));
}

export function setGreenPoints(points) {
  writeValue(STORAGE_KEYS.POINTS, Number(points));
}

export function buildGoogleMapsUrl(lat, lng) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function buildGoogleMapsDirectionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}
