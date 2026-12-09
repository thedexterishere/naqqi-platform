import React from "react";
import { BarChart3, MapPin, CheckCircle2, Wallet, ClipboardList } from "lucide-react";

export default function AdminPortal({ orders, greenPoints }) {
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.price || 0), 0);

  const cards = [
    {
      label: "البلديات المغطاة",
      value: "57 بلدية",
      icon: MapPin,
    },
    {
      label: "إجمالي الطلبات",
      value: String(orders.length),
      icon: ClipboardList,
    },
    {
      label: "الطلبات المكتملة",
      value: String(completedOrders.length),
      icon: CheckCircle2,
    },
    {
      label: "المداخيل المحصلة",
      value: `${totalRevenue.toLocaleString("ar-DZ")} دج`,
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-[#0f241c]">
              لوحة متابعة المؤسسة الناشئة • نَقِّي
            </h1>
            <p className="text-xs text-[#526b60]">
              متابعة فورية لأداء الجولات والطلبات والتحصيل خلال الجلسة
            </p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800 border border-emerald-200">
          إجمالي النقاط الخضراء: {greenPoints}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm space-y-2"
          >
            <div className="flex items-center justify-between text-[#526b60]">
              <span className="text-xs font-bold">{label}</span>
              <Icon className="h-4 w-4 text-emerald-700" />
            </div>
            <div className="text-xl font-extrabold text-[#0f241c]">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
