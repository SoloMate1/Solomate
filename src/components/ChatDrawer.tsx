import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Send,
  MessageCircle,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { CompatibilityPill, VerifiedBadge } from './Badges';

const QUICK_REPLIES = [
  'Chào bạn, mình đồng ý chia đôi tiền phòng 50% nhé!',
  'Khung giờ riêng tư của mình là 14h – 16h30 nha.',
  'Mình chốt lịch trình chung này, hẹn gặp tại điểm đón nhé!',
];

export function ChatDrawer() {
  const {
    user,
    chatThreads,
    activeChatId,
    setActiveChatId,
    chatDrawerOpen,
    setChatDrawerOpen,
    sendChatMessage,
  } = useAppState();

  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeThread =
    chatThreads.find((t) => t.id === activeChatId) || chatThreads[0];
  const isVerified =
    user.isLoggedIn && user.cccdVerified && user.phoneOtpVerified;

  useEffect(() => {
    if (chatDrawerOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatDrawerOpen, activeThread?.messages.length]);

  if (!chatDrawerOpen || !activeThread) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(activeThread.id, draft);
    setDraft('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trò chuyện cùng bạn đồng hành"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={() => setChatDrawerOpen(false)}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl sm:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Threads Sidebar */}
        <aside className="flex max-h-48 shrink-0 flex-col border-b border-[var(--border-subtle)] bg-[#F8FAFB] sm:max-h-none sm:w-64 sm:border-b-0 sm:border-r">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-[var(--color-jade-700)]" />
              <h2 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                Tin nhắn ({chatThreads.length})
              </h2>
            </div>
            <button
              type="button"
              aria-label="Đóng hộp chat"
              onClick={() => setChatDrawerOpen(false)}
              className="rounded-lg p-1 text-[var(--color-ink-500)] hover:bg-white sm:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-row gap-1 overflow-x-auto p-2 sm:flex-1 sm:flex-col sm:overflow-y-auto">
            {chatThreads.map((t) => {
              const selected = t.id === activeThread.id;
              const lastMsg = t.messages[t.messages.length - 1];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveChatId(t.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl p-2.5 text-left transition-colors sm:w-full ${
                    selected
                      ? 'bg-white shadow-xs ring-1 ring-[var(--color-jade-300)]'
                      : 'hover:bg-white/70'
                  }`}
                >
                  <img
                    src={t.avatar}
                    alt={t.partnerName}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-display text-xs font-bold text-[var(--color-ink-900)]">
                        {t.partnerName}
                      </span>
                      {t.unread > 0 && !selected && (
                        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-sos-600)] px-1 text-[10px] font-bold text-white">
                          {t.unread}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-[var(--color-sky-800)]">
                      {t.tripTitle}
                    </p>
                    {lastMsg && (
                      <p className="hidden truncate text-[11px] text-[var(--color-ink-500)] sm:block">
                        {lastMsg.text}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Conversation */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={activeThread.avatar}
                alt={activeThread.partnerName}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="truncate font-display text-sm font-bold text-[var(--color-ink-900)]">
                    {activeThread.partnerName}
                  </h3>
                  <VerifiedBadge verified={activeThread.verified} />
                  <CompatibilityPill score={activeThread.compatibility} />
                </div>
                <p className="truncate text-xs text-[var(--color-ink-500)]">
                  {activeThread.tripTitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                to="/ghep-keo"
                onClick={() => setChatDrawerOpen(false)}
                className="hidden items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-sky-800)] hover:bg-[var(--color-sky-100)] sm:inline-flex"
              >
                <Calendar className="h-3.5 w-3.5" /> Lịch trình
              </Link>
              <button
                type="button"
                aria-label="Đóng hộp chat"
                onClick={() => setChatDrawerOpen(false)}
                className="hidden rounded-lg p-1.5 text-[var(--color-ink-500)] hover:bg-[var(--color-cream-100)] sm:inline-flex"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Gentle verification hint if not verified */}
          {!isVerified && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-sky-300)]/40 bg-[var(--color-sky-100)]/65 px-4 py-2 text-[11px] text-[var(--color-sky-800)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Xác thực SĐT & CCCD để hồ sơ của bạn hiện nhãn “Đã xác thực” với bạn đồng hành.
              </span>
              <Link
                to="/auth"
                onClick={() => setChatDrawerOpen(false)}
                className="font-bold underline"
              >
                Xác thực ngay →
              </Link>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFB] p-4">
            {activeThread.messages.map((msg) => {
              const isMe = msg.sender === 'me';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs sm:text-sm ${
                      isMe
                        ? 'rounded-br-sm bg-[var(--color-jade-700)] text-white'
                        : 'rounded-bl-sm border border-[var(--border-subtle)] bg-white text-[var(--color-ink-900)]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-[var(--color-ink-500)]">
                    {msg.time}
                  </span>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {/* Quick Replies */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] bg-white px-4 py-2">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => sendChatMessage(activeThread.id, qr)}
                className="shrink-0 rounded-full border border-[var(--color-jade-300)] bg-[var(--color-jade-100)]/65 px-3 py-1 text-[11px] font-medium text-[var(--color-jade-900)] hover:bg-[var(--color-jade-100)]"
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-white p-3.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Nhắn tin tới ${activeThread.partnerName}...`}
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-3.5 py-2.5 text-sm text-[var(--color-ink-900)]"
            />
            <button
              type="submit"
              aria-label="Gửi tin nhắn"
              className="btn-primary rounded-xl px-4 py-2.5 text-xs"
            >
              <Send className="h-4 w-4" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
