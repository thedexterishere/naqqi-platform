import React, { useState } from "react";
import { Truck, KeyRound, CheckCircle2, UserX, MapPin, Clock } from "lucide-react";

export default function DriverPortal({ orders, onVerifyPin, onMarkNoShow }) {
  const [pinInputs, setPinInputs] = useState({});

  function handlePinChange(orderId, value) {
    setPinInputs((prev) => ({ ...prev, [orderId]: value }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-[#0f241c]">
              بوابة سائق الشاحنة • تأكيد التسليم عبر PIN
            </h1>
            <p className="text-xs text-[#526b60]">
              أدخل كود PIN المكون من 4 أرقام لتأكيد إتمام الجولة أو سجّل غياب الزبون
            </p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800 border border-emerald-200">
          {orders.length} طلبات في المسار
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-emerald-900/15 bg-white p-8 text-center text-sm text-[#526b60]">
          لا توجد طلبات حالياً. أنشئ طلباً من بوابة الزبون لتجربة التحقق بكود PIN هنا.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => {
            const enteredPin = pinInputs[ord.id] || "";
            return (
              <div
                key={ord.id}
                className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f241c]">
                    <MapPin className="h-4 w-4 text-emerald-700" />
                    <span>{ord.municipality}</span>
                    <span className="text-[#526b60]">•</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                      <Clock className="h-3.5 w-3.5" />
                      {ord.shift}
                    </span>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 border border-emerald-200">
                    {ord.price} دج
                  </span>
                </div>

                <div className="text-xs text-[#526b60]">
                  الحجم: <strong className="text-[#0f241c]">{ord.wasteLabel}</strong> • الرقم:{" "}
                  <span className="font-mono">#{ord.id}</span>
                </div>

                {ord.note && (
                  <div className="rounded-2xl border border-emerald-900/10 bg-[#f9fcfa] px-3.5 py-2 text-xs text-[#0f241c]">
                    ملاحظة الزبون: {ord.note}
                  </div>
                )}

                {ord.status === "pending" ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-[#526b60]" />
                      <input
                        type="text"
                        maxLength={4}
                        value={enteredPin}
                        onChange={(e) => handlePinChange(ord.id, e.target.value)}
                        placeholder={`PIN (${ord.pin})`}
                        className="w-36 rounded-xl border border-emerald-900/20 bg-[#f9fcfa] py-2 pr-9 pl-3 font-mono text-sm font-bold text-[#0f241c] focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => onVerifyPin(ord.id, enteredPin.trim())}
                      className="btn-naqqi inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>تأكيد الاستلام</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onMarkNoShow(ord.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 active:bg-amber-800 active:text-white"
                    >
                      <UserX className="h-4 w-4" />
                      <span>الزبون غائب</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#f9fcfa] px-3.5 py-2 text-xs font-bold text-[#0f241c]">
                    الحالة الحالية:{" "}
                    <span
                      className={
                        ord.status === "completed" ? "text-emerald-700" : "text-amber-700"
                      }
                    >
                      {ord.status === "completed" ? "تم الاستلام بنجاح" : "غياب الزبون"}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
