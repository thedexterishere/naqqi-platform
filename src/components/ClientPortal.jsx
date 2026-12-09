import React, { useEffect, useMemo, useState } from "react";
import {
  MapPin,
  Clock,
  Trash2,
  Leaf,
  Package,
  KeyRound,
  Search,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { ALGIERS_MUNICIPALITIES } from "../data/municipalities";
import { SHIFTS, WASTE_SIZES, SUBSCRIPTION_PACKAGES } from "../data/packages";
import LocationPickerBox from "./LocationPickerBox";

export default function ClientPortal({
  orders,
  currentUser,
  greenPoints,
  activePackageId,
  isPaused,
  onCreateOrder,
  onActivatePackage,
  onTogglePause,
  onRedeemPoints,
  onNotify,
}) {
  const [tab, setTab] = useState("order");
  const [searchQuery, setSearchQuery] = useState("");
  const [municipality, setMunicipality] = useState(
    currentUser?.municipality || "حسين داي"
  );
  const [shift, setShift] = useState("20:00");
  const [selectedSize, setSelectedSize] = useState(WASTE_SIZES[0]);
  const [ecoSorted, setEcoSorted] = useState(false);
  const [note, setNote] = useState("");
  const [location, setLocation] = useState(() => ({
    addressNote: currentUser?.addressNote || "",
  }));

  useEffect(() => {
    if (currentUser?.municipality) {
      setMunicipality(currentUser.municipality);
    }
    if (currentUser?.addressNote) {
      setLocation((prev) => ({
        ...prev,
        addressNote: prev?.addressNote || currentUser.addressNote,
      }));
    }
  }, [currentUser]);

  const filteredMunicipalities = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return ALGIERS_MUNICIPALITIES;
    const matches = ALGIERS_MUNICIPALITIES.filter((m) => m.includes(q));
    return matches.length ? matches : ALGIERS_MUNICIPALITIES;
  }, [searchQuery]);

  const hasActiveSubscription = Boolean(activePackageId && !isPaused);
  const finalPrice = hasActiveSubscription ? 0 : selectedSize.price;

  function handleSubmit(e) {
    e.preventDefault();
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const cleanLocation =
      location && (typeof location.lat === "number" || location.addressNote?.trim())
        ? {
            ...location,
            addressNote: (location.addressNote || "").trim(),
          }
        : null;

    const newOrder = {
      id: `NQ-${Date.now().toString().slice(-5)}`,
      client: currentUser
        ? {
            id: currentUser.id,
            fullName: currentUser.fullName,
            phone: currentUser.phone,
          }
        : null,
      municipality,
      shift,
      wasteLabel: hasActiveSubscription
        ? "مشمول في الباقة الشهرية"
        : selectedSize.label,
      price: finalPrice,
      ecoSorted,
      note: note.trim(),
      location: cleanLocation,
      pin,
      status: "pending",
      createdAt: new Date().toLocaleTimeString("ar-DZ", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    onCreateOrder(newOrder, ecoSorted ? 25 : 0);
    setNote("");
    setEcoSorted(false);
    onNotify(`تم تسجيل طلبك بنجاح • كود الاستلام PIN هو: ${pin}`);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              {currentUser
                ? `مرحباً ${currentUser.fullName} • ${currentUser.phone}`
                : "تجربة حرة بدون اشتراك شهري • الدفع عند الباب"}
            </span>
            <h1 className="text-xl font-extrabold text-[#0f241c]">
              اطلب رفع نفاياتك في الموعد المحدد بكل نظافة وشفافية
            </h1>
            <p className="text-xs sm:text-sm text-[#526b60]">
              تغطية لـ 57 بلدية في ولاية الجزائر مع تحقق آمن عبر كود PIN من 4 أرقام ومكافآت للفرز البيئي.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-emerald-50/90 px-4 py-2.5 border border-emerald-200/80">
            <Leaf className="h-5 w-5 text-emerald-700" />
            <div>
              <div className="text-[11px] font-bold text-[#526b60]">نقاطي الخضراء</div>
              <div className="text-base font-extrabold text-emerald-800">{greenPoints} نقطة</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-emerald-900/10 bg-white p-1.5 shadow-sm">
        {[
          { id: "order", label: "الطلب الحر", icon: Trash2 },
          { id: "packages", label: "الباقات الشهرية", icon: Package },
          { id: "points", label: "نقاطي والفرز", icon: Leaf },
        ].map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition-all ${
                active
                  ? "btn-naqqi is-active"
                  : "bg-emerald-50/40 text-[#0f241c] hover:bg-emerald-100/70 active:bg-emerald-800 active:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {tab === "order" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-emerald-900/10 pb-3">
              <h2 className="text-base font-extrabold text-[#0f241c]">حجز جولة رفع جديدة</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                {hasActiveSubscription ? "مشمول بالاشتراك" : "دفع نقدي عند الباب"}
              </span>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#0f241c]">
                <MapPin className="h-4 w-4 text-emerald-700" />
                <span>البلدية (57 بلدية في ولاية الجزائر)</span>
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-[#526b60]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم البلدية..."
                  className="w-full rounded-xl border border-emerald-900/15 bg-[#f9fcfa] py-2.5 pr-9 pl-3 text-sm text-[#0f241c] focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                className="w-full rounded-xl border border-emerald-900/15 bg-[#f9fcfa] px-3 py-2.5 text-sm font-semibold text-[#0f241c] focus:border-emerald-700 focus:bg-white focus:outline-none"
              >
                {filteredMunicipalities.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#0f241c]">
                <Clock className="h-4 w-4 text-emerald-700" />
                <span>الجولة اليومية (يُغلق الحجز قبل الموعد بـ 15 دقيقة)</span>
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {SHIFTS.map((s) => {
                  const active = shift === s.time;
                  return (
                    <button
                      key={s.time}
                      type="button"
                      onClick={() => setShift(s.time)}
                      className={`rounded-2xl border p-3 text-center transition-all ${
                        active
                          ? "btn-naqqi is-active border-emerald-900"
                          : "border-emerald-900/15 bg-[#f9fcfa] text-[#0f241c] hover:border-emerald-700/40 hover:bg-emerald-50/60 active:bg-emerald-800 active:text-white"
                      }`}
                    >
                      <div className="text-sm font-extrabold">{s.time}</div>
                      <div className={`text-[11px] ${active ? "text-emerald-100" : "text-[#526b60]"}`}>
                        {s.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#0f241c]">
                <Trash2 className="h-4 w-4 text-emerald-700" />
                <span>حجم النفايات والتسعيرة الشفافة</span>
              </label>

              {hasActiveSubscription ? (
                <div className="rounded-2xl border border-emerald-700/25 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-900">
                  باقتك الشهرية مفعّلة حالياً؛ هذا الطلب مشمول في اشتراكك بتكلفة 0 دج.
                </div>
              ) : (
                <div className="space-y-2">
                  {WASTE_SIZES.map((sz) => {
                    const active = selectedSize.id === sz.id;
                    return (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold transition-all ${
                          active
                            ? "btn-naqqi is-active border-emerald-900"
                            : "border-emerald-900/15 bg-[#f9fcfa] text-[#0f241c] hover:border-emerald-700/40 hover:bg-emerald-50/60 active:bg-emerald-800 active:text-white"
                        }`}
                      >
                        <span>{sz.label}</span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                            active
                              ? "bg-emerald-950/50 text-white"
                              : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {sz.price} دج
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <LocationPickerBox location={location} onChangeLocation={setLocation} />

            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-emerald-900/15 bg-emerald-50/50 p-3 text-xs font-semibold text-[#0f241c]">
              <input
                type="checkbox"
                checked={ecoSorted}
                onChange={(e) => setEcoSorted(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-700"
              />
              <span>فصلت البلاستيك أو الكرتون في كيس منفصل (+25 نقطة خضراء)</span>
            </label>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ملاحظة للسائق (رقم العمارة، الطابق، رمز الدخول...)"
              className="w-full rounded-xl border border-emerald-900/15 bg-[#f9fcfa] px-3.5 py-2.5 text-sm text-[#0f241c] focus:border-emerald-700 focus:bg-white focus:outline-none"
            />

            <button
              type="submit"
              className="btn-naqqi flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold shadow-md"
            >
              <span>تأكيد طلب الرفع الآن</span>
              <span className="rounded-full bg-emerald-950/40 px-2.5 py-0.5 text-xs">
                {finalPrice} دج
              </span>
            </button>
          </form>

          <div className="space-y-3 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between border-b border-emerald-900/10 pb-3">
              <h2 className="text-base font-extrabold text-[#0f241c]">طلباتي وكود PIN</h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                {orders.length}
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-900/15 bg-[#f9fcfa] p-6 text-center text-xs text-[#526b60]">
                لا توجد طلبات مسجلة حالياً. أنشئ طلباً لتوليد كود PIN واختباره في بوابة السائق.
              </div>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-0.5">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-emerald-900/10 bg-[#f9fcfa] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#526b60]">
                        #{ord.id} • {ord.createdAt}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          ord.status === "completed"
                            ? "bg-emerald-100 text-emerald-900"
                            : ord.status === "no_show"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-sky-100 text-sky-900"
                        }`}
                      >
                        {ord.status === "completed"
                          ? "مكتمل"
                          : ord.status === "no_show"
                          ? "غياب الزبون"
                          : "قيد الانتظار"}
                      </span>
                    </div>

                    <div className="text-sm font-extrabold text-[#0f241c]">
                      {ord.municipality} — جولة {ord.shift}
                    </div>
                    <div className="text-xs text-[#526b60]">
                      {ord.wasteLabel} •{" "}
                      <span className="font-extrabold text-emerald-800">{ord.price} دج</span>
                    </div>

                    {ord.location?.addressNote && (
                      <div className="text-xs text-[#0f241c]">
                        العنوان: {ord.location.addressNote}
                      </div>
                    )}

                    <div className="flex items-center justify-between rounded-xl border border-dashed border-emerald-700/40 bg-white px-3 py-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#526b60]">
                        <KeyRound className="h-3.5 w-3.5 text-emerald-700" />
                        كود التأكيد PIN
                      </span>
                      <span className="font-mono text-lg font-extrabold tracking-[0.22em] text-emerald-800">
                        {ord.pin}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "packages" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SUBSCRIPTION_PACKAGES.map((pkg) => {
            const isCurrent = activePackageId === pkg.id;
            return (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-sm transition-all ${
                  isCurrent ? "border-emerald-700 ring-2 ring-emerald-700/20" : "border-emerald-900/10"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#0f241c]">{pkg.name}</h3>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800 border border-emerald-200">
                      {pkg.price.toLocaleString("ar-DZ")} دج / {pkg.period}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-emerald-700">{pkg.meta}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#526b60]">{pkg.desc}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onActivatePackage(pkg)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
                      isCurrent
                        ? "btn-naqqi is-active"
                        : "btn-naqqi"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{isCurrent ? "الباقة مفعّلة حالياً" : "تفعيل هذه الباقة"}</span>
                  </button>

                  {isCurrent && pkg.canFreeze && (
                    <button
                      type="button"
                      onClick={onTogglePause}
                      className="flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100 active:bg-amber-800 active:text-white"
                    >
                      {isPaused ? (
                        <>
                          <PlayCircle className="h-4 w-4" />
                          <span>استئناف</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="h-4 w-4" />
                          <span>تجميد</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "points" && (
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#0f241c]">برنامج النقاط الخضراء</h2>
              <p className="text-xs sm:text-sm text-[#526b60]">
                كل 500 نقطة خضراء مكتسبة من فرز النفايات تمنحك جولة رفع مجانية بقيمة 50 دج.
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50 px-4 py-2.5 text-center border border-emerald-200">
              <div className="text-xl font-extrabold text-emerald-800">{greenPoints}</div>
              <div className="text-[11px] font-bold text-[#526b60]">نقطة خضراء</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRedeemPoints}
            className="btn-naqqi rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold"
          >
            استبدال 500 نقطة بجولة مجانية (50 دج)
          </button>
        </div>
      )}
    </div>
  );
}
