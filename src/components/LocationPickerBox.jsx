import React, { useState } from "react";
import { MapPin, Navigation, ExternalLink, AlertCircle } from "lucide-react";
import { buildGoogleMapsUrl } from "../store/storage";

export default function LocationPickerBox({ location, onChangeLocation }) {
  const [loadingGps, setLoadingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");

  const handleRequestLocation = () => {
    setGpsError("");
    if (!("geolocation" in navigator)) {
      setGpsError("متصفحك لا يدعم تحديد الموقع الجغرافي (GPS).");
      return;
    }

    setLoadingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const accuracy = Math.round(pos.coords.accuracy || 0);
        onChangeLocation({
          ...(location || {}),
          lat,
          lng,
          accuracy,
          mapsUrl: buildGoogleMapsUrl(lat, lng),
          capturedAt: new Date().toISOString(),
        });
        setLoadingGps(false);
      },
      (err) => {
        setLoadingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError("تم رفض إذن الموقع. فعّل صلاحية الموقع من إعدادات المتصفح أو الهاتف ثم أعد المحاولة.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsError("تعذر التقاط إشارة الموقع حالياً. تأكد من تشغيل GPS.");
        } else {
          setGpsError("انتهت مهلة تحديد الموقع. أعد المحاولة في مكان مفتوح.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  const hasCoords = typeof location?.lat === "number" && typeof location?.lng === "number";

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <MapPin className="h-4 w-4 text-[#15803d]" />
          <span>موقع الزبون على خرائط جوجل (GPS)</span>
        </div>

        <button
          type="button"
          onClick={handleRequestLocation}
          disabled={loadingGps}
          className="inline-flex items-center gap-2 rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#166534] active:bg-[#064e3b] disabled:opacity-60"
        >
          <Navigation className="h-4 w-4" />
          <span>{loadingGps ? "جاري طلب الإذن وتحديد الموقع..." : "تحديد موقعي من الهاتف"}</span>
        </button>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          تفاصيل إضافية للموقع (الحي، الشارع، رقم العمارة أو معلم قريب)
        </label>
        <input
          type="text"
          value={location?.addressNote || ""}
          onChange={(e) =>
            onChangeLocation({
              ...(location || {}),
              addressNote: e.target.value,
            })
          }
          placeholder="مثال: حي 400 مسكن، عمارة 12، قرب المسجد"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#15803d]"
        />
      </div>

      {gpsError && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>{gpsError}</span>
        </div>
      )}

      {hasCoords && (
        <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700">
              الإحداثيات: <span dir="ltr">{location.lat}, {location.lng}</span>
              {location.accuracy ? ` (دقة ~${location.accuracy}م)` : ""}
            </span>
            <a
              href={buildGoogleMapsUrl(location.lat, location.lng)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#15803d] hover:underline"
            >
              <span>فتح في خرائط جوجل</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <iframe
            title="خريطة موقع الزبون"
            src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=16&output=embed`}
            className="h-44 w-full rounded-lg border border-slate-200"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </div>
  );
}
