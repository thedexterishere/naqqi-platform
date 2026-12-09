import React from "react";
import { Recycle, Home, User, Truck, BarChart3, LogOut } from "lucide-react";

const ROLES = [
  { id: "home", label: "الرئيسية", icon: Home },
  { id: "client", label: "الزبون", icon: User },
  { id: "driver", label: "السائق", icon: Truck },
  { id: "admin", label: "الإدارة", icon: BarChart3 },
];

export default function TopNav({
  activeRole,
  onSelectRole,
  currentUser,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onSelectRole("home")}
          className="flex items-center gap-3 text-right"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm">
            <Recycle className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold text-[#0f241c]">نَقِّي</span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                Naqqi • 57 بلدية
              </span>
            </div>
            <p className="text-xs text-[#526b60]">
              {currentUser
                ? `الحساب النشط: ${currentUser.fullName}`
                : "منصة ذكية لجمع النفايات المجدول والفرز البيئي"}
            </p>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <nav
            aria-label="تبديل الأدوار"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-50/80 p-1.5 border border-emerald-900/10"
          >
            {ROLES.map(({ id, label, icon: Icon }) => {
              const isActive = activeRole === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRole(id)}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-150 ${
                    isActive
                      ? "btn-naqqi is-active shadow-sm"
                      : "bg-white text-[#0f241c] hover:bg-emerald-100/70 active:bg-emerald-800 active:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {currentUser && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 active:bg-amber-800 active:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
