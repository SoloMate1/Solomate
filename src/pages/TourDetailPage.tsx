import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  MapPin,
  ShieldCheck,
  Users,
  XCircle,
  MessageCircle,
  ShieldAlert,
} from 'lucide-react';
import { FEATURED_TOURS } from '../data/tours';
import { formatVND } from '../utils/compatibility';
import { CompatibilityPill, VerifiedBadge } from '../components/Badges';
import { useAppState } from '../context/AppStateContext';

export function TourDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const tour = FEATURED_TOURS.find((t) => t.slug === slug);
  const { user, addBooking, setBookingsDrawerOpen, openChatWith } = useAppState();
  const [joinNotice, setJoinNotice] = useState<string | null>(null);

  if (!tour) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink-900)]">
          Không tìm thấy chuyến đi
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-700)]">
          Đường dẫn chuyến đi không tồn tại hoặc đã đóng ghép.
        </p>
        <Link to="/" className="btn-primary mt-6 text-sm">
          Quay về Trang chủ
        </Link>
      </div>
    );
  }

  const isVerified = user.isLoggedIn && user.cccdVerified && user.phoneOtpVerified;

  const handleJoin = () => {
    if (!isVerified) {
      setJoinNotice(
        'Bạn cần đăng nhập và hoàn tất xác thực SĐT (OTP) + CCCD để gửi yêu cầu tham gia nhóm này.',
      );
      return;
    }
    setJoinNotice(
      `Đã gửi yêu cầu ghép nhóm cho chuyến “${tour.title}”! Trưởng nhóm sẽ nhắn tin trao đổi lịch trình chung & khung giờ riêng tư với bạn.`,
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-sky-800)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Quay lại danh sách chuyến đi
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-8 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-white shadow-[var(--shadow-soft)]">
            <img
              src={tour.image}
              alt={tour.title}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-6 sm:p-8">
              <span className="inline-block rounded-full bg-[var(--color-jade-100)] px-3 py-1 text-xs font-bold text-[var(--color-jade-900)]">
                {tour.style}
              </span>
              <h1 className="font-display mt-3 text-2xl font-extrabold text-[var(--color-ink-900)] sm:text-3xl">
                {tour.title}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--color-sky-800)]">
                {tour.tagline}
              </p>

              <div className="mt-5 grid gap-3 rounded-2xl bg-[var(--color-cream-100)] p-4 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[var(--color-jade-700)]" />
                  <span>{tour.destination}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[var(--color-sky-700)]" />
                  <span>{tour.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[var(--color-jade-700)]" />
                  <span>
                    Đã có {tour.joinedCount} · Tìm thêm {tour.neededCount}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Included & Excluded Costs */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--color-sage-300)] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[var(--color-sage-700)]">
                Chi phí đã bao gồm
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-700)]">
                {tour.includedCosts.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-sage-700)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                Chi phí chưa bao gồm
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-700)]">
                {tour.excludedCosts.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-500)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Daily Itinerary */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[var(--color-ink-900)]">
              Lịch trình từng ngày (có thể chỉnh sửa cùng nhóm)
            </h2>
            <div className="mt-6 space-y-6">
              {tour.dailySchedule.map((day) => (
                <div
                  key={day.day}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                >
                  <span className="font-display inline-block rounded-full bg-[var(--color-sky-100)] px-3 py-0.5 text-xs font-bold text-[var(--color-sky-800)]">
                    Ngày {day.day}
                  </span>
                  <h3 className="font-display mt-2 text-base font-bold text-[var(--color-ink-900)]">
                    {day.title}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-700)]">
                    {day.activities.map((act) => (
                      <li key={act} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-jade-700)]" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar: Pricing & Members */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <div className="rounded-2xl border border-[var(--color-jade-300)] bg-white p-6 shadow-[var(--shadow-soft)]">
              <p className="text-xs font-medium text-[var(--color-ink-500)]">
                Chi phí dự kiến mỗi người (đã chia phòng đôi)
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <p className="font-display text-3xl font-extrabold tabular-nums text-[#E12D2D]">
                  {formatVND(tour.estimatedCost)}
                </p>
                <span className="text-sm tabular-nums text-[var(--color-ink-500)] line-through">
                  {formatVND(tour.soloRoomCost)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--color-ink-700)]">
                Độ tuổi phù hợp: <strong>{tour.ageRange} tuổi</strong> · Tiết kiệm 50% tiền phòng khi ở ghép đôi
              </p>

              <button
                type="button"
                onClick={() => {
                  const bk = addBooking({
                    category: 'Chuyến đi ghép',
                    title: tour.title,
                    subtitle: `${tour.destination} · ${tour.duration} · Ghép phòng đôi tiết kiệm`,
                    partnerName: 'SoloMate Tour',
                    dateLabel: 'Khởi hành cuối tuần này',
                    totalPrice: tour.estimatedCost,
                    discountApplied: 0,
                    sharedRoomSaved: tour.soloRoomCost - tour.estimatedCost,
                  });
                  setJoinNotice(
                    `Đã giữ chỗ chuyến “${tour.title}” (Mã ${bk.bookingCode})! Kiểm tra chi tiết trong mục Đặt chỗ của tôi.`,
                  );
                }}
                className="btn-primary mt-5 w-full text-sm"
              >
                Đặt giữ chỗ ngay
              </button>
              <button
                type="button"
                onClick={handleJoin}
                className="btn-secondary mt-2.5 w-full text-sm"
              >
                Gửi lời mời làm quen nhóm
              </button>
              <button
                type="button"
                onClick={() =>
                  openChatWith({
                    id: `tour-${tour.slug}`,
                    partnerName: `Nhóm ${tour.title}`,
                    verified: true,
                    avatar: tour.members[0]?.avatar || './assets/avatars/avatar-1.png',
                    tripTitle: tour.title,
                    compatibility: tour.members[0]?.compatibility || 92,
                  })
                }
                className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--color-jade-300)] bg-[var(--color-jade-100)]/70 px-4 py-2.5 font-display text-xs font-bold text-[var(--color-jade-900)] transition-colors hover:bg-[var(--color-jade-100)]"
              >
                <MessageCircle className="h-4 w-4" />
                Nhắn tin trao đổi với nhóm
              </button>
              <Link
                to="/khan-cap"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--color-sos-600)]/30 bg-[var(--color-sos-100)]/60 px-3 py-2 text-xs font-semibold text-[var(--color-sos-700)] hover:bg-[var(--color-sos-100)]"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Bật gói Bảo vệ SOS Premium (50.000đ/ngày)
              </Link>
              <Link
                to="/dat-ve"
                className="mt-2.5 block text-center text-xs font-semibold text-[var(--color-sky-800)] hover:underline"
              >
                Đặt thêm vé máy bay / tàu xe đến {tour.destination} →
              </Link>

              {joinNotice && (
                <div className="mt-4 rounded-xl border border-[var(--color-sky-300)] bg-[var(--color-sky-100)] p-3.5 text-xs leading-relaxed text-[var(--color-sky-800)]">
                  {joinNotice}
                  <button
                    type="button"
                    onClick={() => setBookingsDrawerOpen(true)}
                    className="mt-2 block font-bold underline"
                  >
                    Mở Đặt chỗ của tôi →
                  </button>
                  {!isVerified && (
                    <Link
                      to="/auth"
                      className="mt-1 block font-bold underline"
                    >
                      Hoàn tất xác thực hồ sơ ngay →
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Thành viên đã tham gia ({tour.members.length})
                </h2>
                <ShieldCheck className="h-4 w-4 text-[var(--color-jade-700)]" />
              </div>

              <div className="mt-4 space-y-3">
                {tour.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                  >
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                          {member.name}, {member.age}t
                        </span>
                        <span className="text-xs text-[var(--color-ink-500)]">
                          ({member.gender})
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <VerifiedBadge verified={member.verified} />
                        <CompatibilityPill score={member.compatibility} />
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Nhắn tin cho ${member.name}`}
                      onClick={() =>
                        openChatWith({
                          id: member.id,
                          partnerName: member.name,
                          partnerAge: member.age,
                          partnerGender: member.gender,
                          verified: member.verified,
                          avatar: member.avatar,
                          tripTitle: tour.title,
                          compatibility: member.compatibility,
                        })
                      }
                      className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-white p-2 text-[var(--color-jade-700)] hover:bg-[var(--color-jade-100)]"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
