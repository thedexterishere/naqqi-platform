import React, { useState } from "react";
import { MapPin, ShieldCheck, Recycle, Clock, UserPlus, LogIn, ArrowLeft } from "lucide-react";
import { loginClient, registerClient } from "../store/storage";

export default function LandingAndAuth({
  municipalities = [],
  currentUser,
  onAuthSuccess,
  onStartOrdering,
}) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [municipality, setMunicipality] = useState(municipalities[0]?.name || "الجزائر الوسطى");
  const [addressNote, setAddressNote] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register") {
      if (!fullName.trim() || !phone.trim() || password.length < 4) {
        setError("يرجى إدخال الاسم، رقم الهاتف، وكلمة مرور لا تقل عن 4 أحرف.");
        return;
      }
      const res = registerClient({ fullName, phone, password, municipality, addressNote });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthSuccess(res.user);
    } else {
      if (!phone.trim() || !password) {
        setError("يرجى إدخال رقم الهاتف وكلمة المرور.");
        return;
      }
      const res = loginClient({ phone, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthSuccess(res.user);
    }
  };

  return (
    <div dir="rtl" className="space-y-8 py-4">
      <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Recycle className="h-4 w-4 text-emerald-700" />
          <span>نَقِّي — جمع نفايات مجدول وفرز بيئي في 57 بلدية بالجزائر العاصمة</span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          نظافة مضبوطة بالوقت والموقع مع تحقق آمن بكود PIN
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
          تتيح لك منصة <strong>نَقِّي</strong> حجز جولة رفع نفايات حسب الحجم أو الفرز البيئي، وتحديد موقعك
          بدقة عبر GPS الهاتف لكي يصل السائق إلى بابك مباشرة، مع تأكيد الاستلام بكود من 4 أرقام ودفع عند
          الاستلام أو عبر باقة شهرية.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-emerald-50/40 p-4">
            <Clock className="h-5 w-5 text-emerald-700" />
            <div className="mt-2 font-bold text-slate-900">3 جولات يومية</div>
            <p className="mt-1 text-xs text-slate-600">مواعيد واضحة: 08:00 صباحاً، 14:00 زوالاً، 20:00 مساءً.</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-emerald-50/40 p-4">
            <MapPin className="h-5 w-5 text-emerald-700" />
            <div className="mt-2 font-bold text-slate-900">تحديد موقع مباشر</div>
            <p className="mt-1 text-xs text-slate-600">إحداثيات GPS ورابط خرائط جوجل يظهر مباشرة في واجهة السائق.</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-emerald-50/40 p-4">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
            <div className="mt-2 font-bold text-slate-900">كود PIN من 4 أرقام</div>
            <p className="mt-1 text-xs text-slate-600">تحقق موثوق عند تسليم الكيس، مع تسعير حر 50 / 90 / 150 دج.</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-emerald-50/40 p-4">
            <Recycle className="h-5 w-5 text-emerald-700" />
            <div className="mt-2 font-bold text-slate-900">نقاط خضراء وباقات</div>
            <p className="mt-1 text-xs text-slate-600">اكسب نقاطاً مع الفرز البيئي أو اشترك في 5 باقات شهرية.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStartOrdering}
            className="inline-flex items-center gap-2 rounded-xl bg-[#15803d] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#166534] active:bg-[#064e3b]"
          >
            <span>احجز جولة رفع الآن</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
          {currentUser && (
            <span className="text-xs font-medium text-emerald-800">
              مسجّل الدخول حالياً باسم: <strong>{currentUser.fullName}</strong> ({currentUser.phone})
            </span>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
              mode === "login"
                ? "bg-[#064e3b] text-white"
                : "bg-[#15803d] text-white/90 hover:bg-[#166534]"
            }`}
          >
            <LogIn className="h-4 w-4" />
            <span>تسجيل الدخول</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${
              mode === "register"
                ? "bg-[#064e3b] text-white"
                : "bg-[#15803d] text-white/90 hover:bg-[#166534]"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>حساب جديد</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">الاسم الكامل</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: أمين بن علي"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#15803d]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">رقم الهاتف</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0550 00 00 00"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#15803d]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#15803d]"
            />
          </div>

          {mode === "register" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">البلدية (الجزائر العاصمة)</label>
                <select
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#15803d]"
                >
                  {municipalities.map((m, idx) => {
                    const label = typeof m === "string" ? m : m.name || m.nom || `بلدية ${idx + 1}`;
                    return (
                      <option key={label} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">ملاحظة العنوان / المدخل (اختياري)</label>
                <input
                  type="text"
                  value={addressNote}
                  onChange={(e) => setAddressNote(e.target.value)}
                  placeholder="مثال: العمارة B، الطابق الأرضي، قرب المخبزة"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#15803d]"
                />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#15803d] py-3 text-sm font-bold text-white transition hover:bg-[#166534] active:bg-[#064e3b]"
          >
            {mode === "register" ? "إنشاء الحساب والمتابعة" : "دخول إلى حسابي"}
          </button>
        </form>
      </section>
    </div>
  );
}
