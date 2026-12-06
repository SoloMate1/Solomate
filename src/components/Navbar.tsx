import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShieldCheck,
  Menu,
  X,
  Coins,
  UserCheck,
  AlertTriangle,
  Ticket,
  MessageCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ' },
  { to: '/ghep-keo', label: 'Ghép kèo' },
  { to: '/dat-ve', label: 'Đặt vé' },
  { to: '/goi-y-lich-trinh', label: 'Lịch trình' },
  { to: '/khan-cap', label: 'Khẩn cấp (Premium)' },
  { to: '/review', label: 'Review' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    user,
    bookings,
    setBookingsDrawerOpen,
    chatThreads,
    setChatDrawerOpen,
  } = useAppState();
  const isVerified =
    user.isLoggedIn && user.cccdVerified && user.phoneOtpVerified;
  const unreadChats = chatThreads.reduce((s, t) => s + t.unread, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 min-[1360px]:gap-2.5 min-[1360px]:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-xl py-0.5 pr-1 transition-opacity hover:opacity-90"
        >
          <img
            src="./assets/brand/logo-mark.png"
            alt="Logo SoloMate — Solo Travel Community"
            className="h-10 w-10 shrink-0 object-contain"
          />
          <div className="hidden sm:block">
            <span className="font-display block text-base font-bold tracking-tight text-[var(--color-ink-900)]">
              SoloMate
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-[var(--color-ink-500)] min-[1360px]:block">
              Đi một mình, không đi lẻ loi
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Thanh điều hướng chính"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-2 py-2 text-[12px] font-semibold transition-colors min-[1360px]:px-2.5 min-[1360px]:text-[13px] ${
                  isActive
                    ? 'bg-[var(--color-jade-100)] text-[var(--color-jade-900)]'
                    : 'text-[var(--color-ink-700)] hover:bg-[var(--color-cream-100)] hover:text-[var(--color-ink-900)]'
                }`
              }
            >
              {item.to === '/khan-cap' ? (
                <span className="inline-flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-[var(--color-sos-600)]" />
                  <span>{item.label}</span>
                  {user.premiumActive && (
                    <span className="rounded-full bg-[var(--color-sage-100)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-sage-700)]">
                      Bật
                    </span>
                  )}
                </span>
              ) : (
                item.label
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden shrink-0 items-center gap-1.5 lg:flex min-[1360px]:gap-2">
          <button
            type="button"
            onClick={() => setChatDrawerOpen(true)}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-ink-900)] transition-colors hover:bg-[var(--color-jade-100)]"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-[var(--color-jade-700)]" />
            <span>Chat</span>
            {unreadChats > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-sos-600)] px-1 text-[10px] font-bold text-white">
                {unreadChats}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setBookingsDrawerOpen(true)}
            className="relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-ink-900)] transition-colors hover:bg-[var(--color-cream-100)]"
          >
            <Ticket className="h-4 w-4 shrink-0 text-[var(--color-sky-700)]" />
            <span>Đặt chỗ</span>
            {bookings.length > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-jade-700)] px-1 text-[10px] font-bold text-white">
                {bookings.length}
              </span>
            )}
          </button>

          <Link
            to="/review"
            title="Xu tích luỹ đổi ưu đãi"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--color-amber-100)] bg-[var(--color-amber-100)]/70 px-2.5 py-1.5 text-xs font-bold text-[var(--color-amber-600)]"
          >
            <Coins className="h-3.5 w-3.5 shrink-0" />
            <span>{user.coins} xu</span>
          </Link>

          <Link
            to="/auth"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-all ${
              user.isLoggedIn
                ? 'border border-[var(--color-jade-300)] bg-white text-[var(--color-jade-900)] hover:bg-[var(--color-jade-100)]'
                : 'bg-[var(--color-sky-700)] text-white hover:bg-[var(--color-sky-800)]'
            }`}
          >
            {user.isLoggedIn ? (
              <>
                {isVerified ? (
                  <ShieldCheck className="h-4 w-4 text-[var(--color-jade-700)]" />
                ) : (
                  <UserCheck className="h-4 w-4 text-[var(--color-sky-700)]" />
                )}
                <span>{user.username}</span>
                {isVerified && (
                  <span className="hidden rounded-full bg-[var(--color-jade-100)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-jade-700)] min-[1360px]:inline">
                    Đã xác thực
                  </span>
                )}
              </>
            ) : (
              <span>Đăng ký / Đăng nhập</span>
            )}
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <button
            type="button"
            aria-label="Tin nhắn"
            onClick={() => setChatDrawerOpen(true)}
            className="relative inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-2 text-[var(--color-ink-900)]"
          >
            <MessageCircle className="h-5 w-5 text-[var(--color-jade-700)]" />
            {unreadChats > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-sos-600)] px-1 text-[10px] font-bold text-white">
                {unreadChats}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Đơn đặt chỗ"
            onClick={() => setBookingsDrawerOpen(true)}
            className="relative inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-2 text-[var(--color-ink-900)]"
          >
            <Ticket className="h-5 w-5 text-[var(--color-sky-700)]" />
            {bookings.length > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-jade-700)] px-1 text-[10px] font-bold text-white">
                {bookings.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white p-2 text-[var(--color-ink-900)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Menu di động">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-[var(--color-jade-100)] text-[var(--color-jade-900)]'
                      : 'text-[var(--color-ink-700)] hover:bg-[var(--color-cream-100)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-amber-100)] px-3 py-1.5 text-xs font-bold text-[var(--color-amber-600)]">
                <Coins className="h-3.5 w-3.5" /> {user.coins} xu
              </span>
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="btn-primary px-4 py-2 text-xs"
              >
                {user.isLoggedIn ? (
                  <>
                    <span>{user.username}</span>
                    {isVerified && (
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                        Đã xác thực
                      </span>
                    )}
                  </>
                ) : (
                  'Đăng ký / Đăng nhập'
                )}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
