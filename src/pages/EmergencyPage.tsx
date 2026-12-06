import { useState } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  MapPin,
  CheckCircle2,
  UserCheck,
  Coins,
  HeartHandshake,
  Navigation,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SAFETY_PLACES } from '../data/reviews';
import { formatVND } from '../utils/compatibility';

export function EmergencyPage() {
  const {
    user,
    sosLogs,
    activatePremium,
    saveEmergencyContact,
    triggerSos,
    sendSafeArrival,
  } = useAppState();

  const [days, setDays] = useState(user.premiumDays || 3);
  const [useCoins, setUseCoins] = useState(false);

  const [contactName, setContactName] = useState(user.emergencyContact.name);
  const [contactRelation, setContactRelation] = useState(
    user.emergencyContact.relation,
  );
  const [contactPhone, setContactPhone] = useState(user.emergencyContact.phone);
  const [contactSaved, setContactSaved] = useState(false);

  const [selectedPlace, setSelectedPlace] = useState(SAFETY_PLACES[0]);
  const [premiumNotice, setPremiumNotice] = useState<string | null>(null);
  const [requirePremiumAlert, setRequirePremiumAlert] = useState<
    'sos' | 'safe' | null
  >(null);

  const baseCost = days * 50000;
  const maxDiscountCoins = Math.min(user.coins, Math.floor(baseCost / 1000));
  const discountVnd = useCoins ? maxDiscountCoins * 1000 : 0;
  const finalCost = Math.max(0, baseCost - discountVnd);

  const handleActivate = () => {
    activatePremium(days, useCoins ? maxDiscountCoins : 0);
    setRequirePremiumAlert(null);
    setPremiumNotice(
      `Đã kích hoạt gói Bảo vệ SOS Premium (${days} ngày) thành công! Nút SOS khẩn cấp và Xác nhận an toàn đã mở khóa.`,
    );
  };

  const handleSosClick = () => {
    if (!user.premiumActive) {
      setRequirePremiumAlert('sos');
      return;
    }
    setRequirePremiumAlert(null);
    triggerSos();
  };

  const handleSafeArrivalClick = () => {
    if (!user.premiumActive) {
      setRequirePremiumAlert('safe');
      return;
    }
    setRequirePremiumAlert(null);
    sendSafeArrival();
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    saveEmergencyContact({
      name: contactName,
      relation: contactRelation,
      phone: contactPhone,
    });
    setContactSaved(true);
    setTimeout(() => setContactSaved(false), 3000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-sos-100)] px-3 py-1 text-xs font-bold text-[var(--color-sos-700)]">
            <ShieldAlert className="h-3.5 w-3.5" />
            Gói bảo vệ chuyến đi Premium
          </span>
          <h1 className="font-display mt-2 text-2xl font-extrabold text-[var(--color-ink-900)] sm:text-3xl">
            Khẩn cấp (Premium) & Bản đồ an toàn
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-ink-700)]">
            Mua bảo hiểm du lịch chỉ <strong>50.000đ/ngày</strong> (ví dụ chuyến 3 ngày = 150.000đ) để mở khóa Nút SOS một chạm, Bản đồ điểm hỗ trợ gần nhất và Xác nhận an toàn cho người thân.
          </p>
        </div>

        {/* Quick Emergency Numbers */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--color-sos-600)]/30 bg-white p-3 shadow-xs">
          <span className="text-xs font-bold text-[var(--color-ink-700)]">
            Số khẩn cấp nhanh:
          </span>
          <a
            href="tel:113"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-sos-100)] px-3 py-1 text-xs font-bold text-[var(--color-sos-700)] hover:bg-[var(--color-sos-600)] hover:text-white"
          >
            <PhoneCall className="h-3 w-3" /> 113 (Công an)
          </a>
          <a
            href="tel:114"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-sos-100)] px-3 py-1 text-xs font-bold text-[var(--color-sos-700)] hover:bg-[var(--color-sos-600)] hover:text-white"
          >
            <PhoneCall className="h-3 w-3" /> 114 (Cứu hoả)
          </a>
          <a
            href="tel:115"
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-sos-100)] px-3 py-1 text-xs font-bold text-[var(--color-sos-700)] hover:bg-[var(--color-sos-600)] hover:text-white"
          >
            <PhoneCall className="h-3 w-3" /> 115 (Cấp cứu)
          </a>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Activation + Emergency Contact + SOS Controls */}
        <div className="space-y-6 lg:col-span-5">
          {/* Premium Insurance Purchase Box */}
          <div className="rounded-2xl border border-[var(--color-jade-300)] bg-white p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--color-ink-900)]">
                1. Kích hoạt gói bảo hiểm Premium
              </h2>
              {user.premiumActive && (
                <span className="rounded-full bg-[var(--color-sage-100)] px-3 py-1 text-xs font-bold text-[var(--color-sage-700)]">
                  Đang hiệu lực ({user.premiumDays} ngày)
                </span>
              )}
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="premium-days"
                  className="font-medium text-[var(--color-ink-700)]"
                >
                  Số ngày chuyến đi (50.000đ/ngày):
                </label>
                <input
                  id="premium-days"
                  type="number"
                  min={1}
                  max={30}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                  className="w-24 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-center font-bold"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--color-amber-100)] bg-[var(--color-amber-100)]/60 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-semibold text-[var(--color-amber-600)]">
                  <Coins className="h-4 w-4" />
                  Đổi {user.coins} xu Review (-{formatVND(maxDiscountCoins * 1000)})
                </span>
                <input
                  type="checkbox"
                  checked={useCoins}
                  onChange={(e) => setUseCoins(e.target.checked)}
                  disabled={user.coins <= 0}
                  className="h-4 w-4 accent-[var(--color-amber-600)]"
                />
              </label>

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="text-[var(--color-ink-700)]">Tổng thanh toán:</span>
                <span className="font-display text-xl font-extrabold text-[var(--color-jade-900)]">
                  {formatVND(finalCost)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleActivate}
                className="btn-primary w-full text-sm"
              >
                {user.premiumActive
                  ? 'Gia hạn / Cập nhật gói Premium'
                  : 'Mở khóa toàn bộ tính năng SOS Premium'}
              </button>

              {premiumNotice && (
                <div className="flex items-start gap-2 rounded-xl border border-[var(--color-sage-300)] bg-[var(--color-sage-100)] p-3 text-xs font-semibold text-[var(--color-sage-700)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{premiumNotice}</span>
                </div>
              )}
            </div>
          </div>

          {/* 2. Emergency Contact */}
          <form
            onSubmit={handleSaveContact}
            className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6"
          >
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 text-[var(--color-jade-700)]" />
              <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                2. Liên hệ người thân đáng tin nhất
              </h2>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Họ tên người thân"
                className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  placeholder="Quan hệ (Bố/Mẹ/Anh/Chị)"
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2"
                />
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Số điện thoại"
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2"
                />
              </div>
              <button type="submit" className="btn-secondary w-full text-xs">
                Lưu thông tin người thân
              </button>
              {contactSaved && (
                <p className="text-xs font-semibold text-[var(--color-sage-700)]">
                  ✓ Đã cập nhật người thân nhận cảnh báo SOS!
                </p>
              )}
            </div>
          </form>

          {/* 3. SOS & Safe Arrival Actions */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
              3. Nút SOS & Xác nhận an toàn
            </h2>
            {!user.premiumActive && (
              <p className="mt-1 text-xs text-[var(--color-ink-500)]">
                Kích hoạt gói bảo vệ chuyến đi Premium ở bước 1 để bật nút SOS khẩn cấp và xác nhận an toàn.
              </p>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleSosClick}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-display text-sm font-bold text-white shadow-sm transition-all ${
                  user.premiumActive
                    ? 'bg-[var(--color-sos-600)] hover:bg-[var(--color-sos-700)]'
                    : 'bg-[var(--color-sos-600)]/75 hover:bg-[var(--color-sos-600)]'
                }`}
              >
                <ShieldAlert className="h-5 w-5" />
                NÚT SOS KHẨN CẤP
              </button>

              <button
                type="button"
                onClick={handleSafeArrivalClick}
                className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3.5 font-display text-sm font-bold transition-all ${
                  user.premiumActive
                    ? 'border-[var(--color-sage-300)] bg-[var(--color-sage-100)] text-[var(--color-sage-700)] hover:bg-[var(--color-sage-300)]/40'
                    : 'border-[var(--color-sage-300)] bg-[var(--color-sage-100)]/60 text-[var(--color-sage-700)] hover:bg-[var(--color-sage-100)]'
                }`}
              >
                <CheckCircle2 className="h-5 w-5" />
                Tôi đã đến nơi
              </button>
            </div>

            {requirePremiumAlert && !user.premiumActive && (
              <div className="mt-4 rounded-xl border border-[var(--color-sos-600)]/35 bg-[var(--color-sos-100)] p-3.5 text-xs text-[var(--color-sos-700)]">
                <p className="font-semibold">
                  Tính năng này thuộc gói Bảo vệ SOS Premium ({formatVND(finalCost)} cho {days} ngày).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleActivate();
                    if (requirePremiumAlert === 'sos') {
                      triggerSos();
                    } else {
                      sendSafeArrival();
                    }
                  }}
                  className="btn-primary mt-2.5 px-4 py-2 text-xs"
                >
                  Kích hoạt gói Premium & Gửi ngay
                </button>
              </div>
            )}

            {sosLogs.length > 0 && (
              <div className="mt-4 space-y-2 rounded-xl bg-[var(--color-cream-100)] p-3.5 text-xs">
                <p className="font-bold text-[var(--color-ink-900)]">
                  Thông báo an toàn đã gửi:
                </p>
                {sosLogs.map((log, i) => (
                  <p key={i} className="leading-relaxed text-[var(--color-ink-700)]">
                    {log}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Interactive Safety Map */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--color-ink-900)]">
                  4. Bản đồ an toàn (Điểm hỗ trợ gần nhất)
                </h2>
                <p className="text-xs text-[var(--color-ink-500)]">
                  Chỉ dẫn công an, bệnh viện và trạm y tế quanh khu vực hành trình của bạn.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-100)] px-3 py-1 text-xs font-semibold text-[var(--color-jade-900)]">
                <Navigation className="h-3.5 w-3.5" /> Điểm hỗ trợ gần bạn
              </span>
            </div>

            {/* Interactive stylized pastel safety map */}
            <div className="relative mt-5 h-80 w-full overflow-hidden rounded-2xl border border-[var(--color-jade-300)] bg-gradient-to-br from-[#e7f4ee] via-[#fefcf6] to-[#e4f0fa]">
              {/* Decorative grid & river paths */}
              <svg
                aria-hidden="true"
                className="absolute inset-0 h-full w-full opacity-55"
                viewBox="0 0 800 400"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 240 Q 220 180 420 250 T 800 190"
                  fill="none"
                  stroke="#a7cce6"
                  strokeWidth="22"
                />
                <path
                  d="M120 0 L 180 400 M 440 0 L 400 400 M 640 0 L 680 400 M 0 120 L 800 140"
                  fill="none"
                  stroke="#e5decd"
                  strokeWidth="3"
                />
              </svg>

              {/* Current User Position */}
              <div
                style={{ left: '48%', top: '50%' }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div className="flex flex-col items-center">
                  <span className="h-4 w-4 animate-ping rounded-full bg-[var(--color-sky-500)] opacity-60" />
                  <span className="-mt-4 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[var(--color-sky-700)] text-white shadow-md">
                    <UserCheck className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[var(--color-ink-900)] shadow-xs">
                    Vị trí của bạn
                  </span>
                </div>
              </div>

              {/* Safety Pins */}
              {SAFETY_PLACES.map((place) => {
                const isSelected = selectedPlace.id === place.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => setSelectedPlace(place)}
                    style={{
                      left: `${place.xPercent}%`,
                      top: `${place.yPercent}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                      isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-sm ${
                        isSelected
                          ? 'border-[var(--color-jade-900)] bg-[var(--color-jade-900)] text-white'
                          : 'border-[var(--color-jade-300)] bg-white text-[var(--color-ink-900)]'
                      }`}
                    >
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{place.type}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Safety Place Info + List */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {SAFETY_PLACES.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => setSelectedPlace(place)}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    selectedPlace.id === place.id
                      ? 'border-[var(--color-jade-700)] bg-[var(--color-jade-100)]/60'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-jade-900)]">
                      {place.type}
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-sky-800)]">
                      Cách {place.distance}
                    </span>
                  </div>
                  <p className="font-display mt-2 text-sm font-bold text-[var(--color-ink-900)]">
                    {place.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-700)]">
                    {place.address} · Gọi nhanh: <strong>{place.phone}</strong>
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
