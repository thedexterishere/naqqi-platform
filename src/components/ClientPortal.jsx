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
              
