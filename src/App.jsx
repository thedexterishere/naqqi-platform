import React, { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import TopNav from "./components/TopNav";
import LandingAndAuth from "./components/LandingAndAuth";
import ClientPortal from "./components/ClientPortal";
import DriverPortal from "./components/DriverPortal";
import AdminPortal from "./components/AdminPortal";
import {
  readValue,
  writeValue,
  getCurrentUser,
  setCurrentUser,
} from "./store/storage";

const STORAGE_KEYS = {
  role: "naqqi_v3_role",
  orders: "naqqi_v3_orders",
  points: "naqqi_v3_points",
  packageId: "naqqi_v3_package_id",
  paused: "naqqi_v3_paused",
};

export default function App() {
  const [currentUser, setCurrentUserState] = useState(() => getCurrentUser());
  const [activeRole, setActiveRole] = useState(() => {
    const user = getCurrentUser();
    const savedRole = readValue(STORAGE_KEYS.role, "home");
    if (savedRole === "client" && !user) return "home";
    return savedRole;
  });
  const [orders, setOrders] = useState(() =>
    readValue(STORAGE_KEYS.orders, [])
  );
  const [greenPoints, setGreenPoints] = useState(() =>
    readValue(STORAGE_KEYS.points, 120)
  );
  const [activePackageId, setActivePackageId] = useState(() =>
    readValue(STORAGE_KEYS.packageId, "")
  );
  const [isPaused, setIsPaused] = useState(() =>
    readValue(STORAGE_KEYS.paused, false)
  );
  const [toast, setToast] = useState("");

  useEffect(() => {
    writeValue(STORAGE_KEYS.role, activeRole);
  }, [activeRole]);

  useEffect(() => {
    writeValue(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    writeValue(STORAGE_KEYS.points, greenPoints);
  }, [greenPoints]);

  useEffect(() => {
    writeValue(STORAGE_KEYS.packageId, activePackageId);
  }, [activePackageId]);

  useEffect(() => {
    writeValue(STORAGE_KEYS.paused, isPaused);
  }, [isPaused]);

  function notify(message) {
    setToast(message);
  }

  function handleSelectRole(nextRole) {
    if (nextRole === "client" && !currentUser) {
      setActiveRole("home");
      notify("يرجى تسجيل الدخول أو إنشاء حساب جديد أولاً للوصول إلى واجهة الزبون.");
      return;
    }
    setActiveRole(nextRole);
  }

  function handleAuthSuccess(user) {
    setCurrentUser(user);
    setCurrentUserState(user);
    notify(`مرحباً بك يا ${user.fullName} في منصة نَقِّي.`);
    setActiveRole("client");
  }

  function handleLogout() {
    setCurrentUser(null);
    setCurrentUserState(null);
    setActiveRole("home");
    notify("تم تسجيل الخروج. يرجى تسجيل الدخول أو إنشاء حساب للدخول إلى واجهة الزبون.");
  }

  function handleCreateOrder(newOrder, earnedPoints) {
    const enrichedOrder = {
      ...newOrder,
      client:
        newOrder.client ||
        (currentUser
          ? {
              id: currentUser.id,
              fullName: currentUser.fullName,
              phone: currentUser.phone,
              municipality: currentUser.municipality,
              addressNote: currentUser.addressNote,
            }
          : null),
    };
    setOrders((prev) => [enrichedOrder, ...prev]);
    if (earnedPoints > 0) {
      setGreenPoints((prev) => prev + earnedPoints);
    }
  }

  function handleVerifyPin(orderId, enteredPin) {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    if (enteredPin === target.pin) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "completed" } : o))
      );
      notify(`تم تأكيد استلام الطلب #${orderId} بنجاح عبر كود PIN.`);
    } else {
      notify("كود PIN غير صحيح. يرجى إدخال الرقم المكون من 4 أرقام.");
    }
  }

  function handleMarkNoShow(orderId) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "no_show" } : o))
    );
    notify(`تم تسجيل حالة غياب الزبون للطلب #${orderId}.`);
  }

  function handleActivatePackage(pkg) {
    setActivePackageId(pkg.id);
    setIsPaused(false);
    notify(`تم تفعيل ${pkg.name} بنجاح.`);
  }

  function handleTogglePause() {
    setIsPaused((prev) => {
      const next = !prev;
      notify(next ? "تم تجميد الاشتراك مؤقتاً." : "تم استئناف الاشتراك.");
      return next;
    });
  }

  function handleRedeemPoints() {
    if (greenPoints < 500) {
      notify("تحتاج إلى 500 نقطة خضراء لاستبدالها بجولة مجانية.");
      return;
    }
    setGreenPoints((prev) => prev - 500);
    notify("تم استبدال 500 نقطة خضراء بجولة رفع مجانية بقيمة 50 دج.");
  }

  const showClientPortal = activeRole === "client" && Boolean(currentUser);
  const showLanding = activeRole === "home" || (activeRole === "client" && !currentUser);

  return (
    <div className="min-h-screen bg-[#f6faf8] text-[#0f241c] pb-12">
      <TopNav
        activeRole={activeRole}
        onSelectRole={handleSelectRole}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-5xl px-4 pt-5">
        {toast && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-700/25 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-950 shadow-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast("")}
              className="rounded-lg p-1 text-emerald-800 hover:bg-emerald-200/60"
              aria-label="إغلاق التنبيه"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {showLanding && (
          <LandingAndAuth
            currentUser={currentUser}
            onAuthSuccess={handleAuthSuccess}
            onStartOrdering={() => {
              if (!currentUser) {
                notify("أكمل تسجيل الدخول أو إنشاء الحساب أولاً للدخول إلى واجهة الزبون.");
                return;
              }
              setActiveRole("client");
            }}
          />
        )}

        {showClientPortal && (
          <ClientPortal
            orders={orders}
            currentUser={currentUser}
            greenPoints={greenPoints}
            activePackageId={activePackageId}
            isPaused={isPaused}
            onCreateOrder={handleCreateOrder}
            onActivatePackage={handleActivatePackage}
            onTogglePause={handleTogglePause}
            onRedeemPoints={handleRedeemPoints}
            onNotify={notify}
          />
        )}

        {activeRole === "driver" && (
          <DriverPortal
            orders={orders}
            onVerifyPin={handleVerifyPin}
            onMarkNoShow={handleMarkNoShow}
          />
        )}

        {activeRole === "admin" && (
          <AdminPortal orders={orders} greenPoints={greenPoints} />
        )}
      </main>
    </div>
  );
}
