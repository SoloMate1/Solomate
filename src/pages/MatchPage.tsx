import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Plus,
  Calendar,
  Lock,
  Users,
  Send,
  CheckCircle2,
  Trash2,
  ArrowRightLeft,
  MessageCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { ExpectationAnswers, TravelStyle } from '../types';
import {
  BUDGET_LABELS,
  CHAT_LABELS,
  PACE_LABELS,
  SCHEDULE_LABELS,
  calculateCompatibility,
  formatVND,
} from '../utils/compatibility';
import { CompatibilityPill, VerifiedBadge } from '../components/Badges';

const TRAVEL_STYLES: TravelStyle[] = [
  'Trekking săn mây',
  'Phượt khám phá',
  'Nghỉ dưỡng biển',
  'Văn hoá và ẩm thực',
  'Chữa lành cuối tuần',
];

export function MatchPage() {
  const [searchParams] = useSearchParams();
  const initialTour = searchParams.get('tour') || '';

  const {
    user,
    matchCards,
    connectedIds,
    scheduleSlots,
    updateExpectations,
    toggleConnect,
    addMatchCard,
    toggleScheduleMode,
    addScheduleSlot,
    removeScheduleSlot,
    openChatWith,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<'cards' | 'schedule'>('cards');
  const [destinationQuery, setDestinationQuery] = useState(initialTour);
  const [dateQuery, setDateQuery] = useState('');
  const [ageGroup, setAgeGroup] = useState<'all' | '18-24' | '25-30'>('all');
  const [selectedStyle, setSelectedStyle] = useState<TravelStyle | 'all'>('all');
  const [sameGenderOnly, setSameGenderOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [feedbackBanner, setFeedbackBanner] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Create new match post state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newDest, setNewDest] = useState('Đà Lạt');
  const [newTitle, setNewTitle] = useState('');
  const [newStyle, setNewStyle] = useState<TravelStyle>('Chữa lành cuối tuần');
  const [newDate, setNewDate] = useState('Chủ nhật tuần tới');
  const [newCost, setNewCost] = useState(1200000);
  const [newSplit, setNewSplit] = useState('Chia đôi tiền di chuyển/khách sạn');
  const [newCompanionType, setNewCompanionType] = useState<
    'Toàn bộ chuyến đi' | 'Một phần hành trình'
  >('Một phần hành trình');

  // Schedule slot form
  const [slotHour, setSlotHour] = useState('16:30 – 18:00');
  const [slotTitle, setSlotTitle] = useState('');
  const [slotMode, setSlotMode] = useState<'shared' | 'private'>('private');

  const filteredCards = useMemo(() => {
    return matchCards
      .map((card) => ({
        ...card,
        compatibility: calculateCompatibility(user.expectations, card.expectations),
      }))
      .filter((card) => {
        if (destinationQuery.trim()) {
          const q = destinationQuery.trim().toLowerCase();
          const hit =
            card.destination.toLowerCase().includes(q) ||
            card.activityTitle.toLowerCase().includes(q) ||
            card.authorName.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (dateQuery && !card.dateISO.includes(dateQuery)) return false;
        if (ageGroup === '18-24' && (card.age < 18 || card.age > 24)) return false;
        if (ageGroup === '25-30' && (card.age < 25 || card.age > 30)) return false;
        if (selectedStyle !== 'all' && card.style !== selectedStyle) return false;
        if (sameGenderOnly && card.gender !== user.gender) return false;
        if (verifiedOnly && !card.verified) return false;
        return true;
      })
      .sort((a, b) => b.compatibility - a.compatibility);
  }, [
    matchCards,
    user.expectations,
    user.gender,
    destinationQuery,
    dateQuery,
    ageGroup,
    selectedStyle,
    sameGenderOnly,
    verifiedOnly,
  ]);

  const handleExpectationChange = <K extends keyof ExpectationAnswers>(
    key: K,
    val: ExpectationAnswers[K],
  ) => {
    updateExpectations({ ...user.expectations, [key]: val });
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addMatchCard({
      destination: newDest,
      activityTitle: newTitle,
      style: newStyle,
      dateLabel: newDate,
      dateISO: '2026-12-20',
      joinedCount: 1,
      neededCount: 2,
      estimatedCost: Number(newCost) || 1000000,
      splitNote: newSplit,
      companionType: newCompanionType,
      bio: 'Tìm bạn đồng hành cùng nhịp đi và minh bạch chi phí.',
    });
    setNewTitle('');
    setShowCreateForm(false);
    setFeedbackBanner({
      ok: true,
      message: 'Đã đăng thẻ ghép kèo mới của bạn lên bảng ghép đôi!',
    });
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotTitle.trim()) return;
    addScheduleSlot({
      hour: slotHour,
      title: slotTitle,
      mode: slotMode,
      note:
        slotMode === 'private'
          ? 'Thành viên khác chỉ thấy trạng thái “đang bận”'
          : 'Đi chung · Hiển thị công khai với nhóm',
    });
    setSlotTitle('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-jade-700)]">
            Kết nối bạn đồng hành
          </span>
          <h1 className="font-display mt-1 text-2xl font-extrabold text-[var(--color-ink-900)] sm:text-3xl">
            Thẻ ghép kèo & Quản lý lịch trình riêng tư
          </h1>
          <p className="mt-1.5 text-sm text-[var(--color-ink-700)]">
            Lọc bạn đồng hành theo 6 tiêu chí, đối chiếu bảng kỳ vọng và cài khung giờ đi chung / riêng tư.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 rounded-2xl border border-[var(--border-subtle)] bg-white p-1 shadow-xs sm:inline-flex sm:w-auto sm:rounded-full">
          <button
            type="button"
            onClick={() => setActiveTab('cards')}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-center text-xs font-semibold sm:rounded-full sm:px-4 sm:text-sm ${
              activeTab === 'cards'
                ? 'bg-[var(--color-jade-700)] text-white'
                : 'text-[var(--color-ink-700)]'
            }`}
          >
            Thẻ ghép kèo ({filteredCards.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-center text-xs font-semibold sm:rounded-full sm:px-4 sm:text-sm ${
              activeTab === 'schedule'
                ? 'bg-[var(--color-sky-700)] text-white'
                : 'text-[var(--color-ink-700)]'
            }`}
          >
            <span className="sm:hidden">Lịch & giờ riêng</span>
            <span className="hidden sm:inline">Quản lý lịch trình & giờ riêng tư</span>
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div
          className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            feedbackBanner.ok
              ? 'border-[var(--color-sage-300)] bg-[var(--color-sage-100)] text-[var(--color-sage-700)]'
              : 'border-[var(--color-sos-600)]/40 bg-[var(--color-sos-100)] text-[var(--color-sos-700)]'
          }`}
        >
          <span>{feedbackBanner.message}</span>
          {!feedbackBanner.ok && (
            <Link to="/auth" className="font-bold underline">
              Xác thực tài khoản ngay →
            </Link>
          )}
        </div>
      )}

      {activeTab === 'cards' ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Column: Expectation Quiz + Filters */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white p-2 shadow-xs">
              <img
                src="./assets/graphics/graphic-matching.png"
                alt="Minh họa kết nối bạn đồng hành thông minh SoloMate"
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
            </div>

            {/* Expectation Questionnaire */}
            <div className="rounded-2xl border border-[var(--color-jade-300)] bg-white p-5 shadow-[var(--shadow-soft)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[var(--color-jade-700)]" />
                <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Bảng câu hỏi kỳ vọng của bạn
                </h2>
              </div>
              <p className="mt-1 text-xs text-[var(--color-ink-500)]">
                Chọn thói quen của bạn để tìm những người bạn đồng hành hợp nhịp nhất.
              </p>

              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-900)]">
                    1. Nhịp độ di chuyển
                  </label>
                  <select
                    value={user.expectations.pace}
                    onChange={(e) =>
                      handleExpectationChange(
                        'pace',
                        e.target.value as ExpectationAnswers['pace'],
                      )
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  >
                    {Object.entries(PACE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-900)]">
                    2. Giờ giấc sinh hoạt
                  </label>
                  <select
                    value={user.expectations.schedule}
                    onChange={(e) =>
                      handleExpectationChange(
                        'schedule',
                        e.target.value as ExpectationAnswers['schedule'],
                      )
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  >
                    {Object.entries(SCHEDULE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-900)]">
                    3. Mức chi tiêu mỗi ngày
                  </label>
                  <select
                    value={user.expectations.budget}
                    onChange={(e) =>
                      handleExpectationChange(
                        'budget',
                        e.target.value as ExpectationAnswers['budget'],
                      )
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  >
                    {Object.entries(BUDGET_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-900)]">
                    4. Mức độ trò chuyện
                  </label>
                  <select
                    value={user.expectations.chatLevel}
                    onChange={(e) =>
                      handleExpectationChange(
                        'chatLevel',
                        e.target.value as ExpectationAnswers['chatLevel'],
                      )
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                  >
                    {Object.entries(CHAT_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Post Match Button */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--color-cream-100)] p-5">
              <h3 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                Chưa thấy kèo đúng ý?
              </h3>
              <p className="mt-1 text-xs text-[var(--color-ink-700)]">
                Đăng nhu cầu tìm bạn đồng hành theo cung đường & khung giờ của bạn.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="btn-primary mt-3 w-full text-xs"
              >
                <Plus className="h-4 w-4" />
                {showCreateForm ? 'Đóng biểu mẫu đăng kèo' : 'Đăng kèo tìm bạn đồng hành'}
              </button>
            </div>
          </aside>

          {/* Right Column: Search Bar + Style Chips + Feed Cards */}
          <div className="space-y-6 lg:col-span-8">
            {/* Search & Advanced Filters */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="relative sm:col-span-2">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--color-ink-500)]" />
                  <input
                    type="text"
                    value={destinationQuery}
                    onChange={(e) => setDestinationQuery(e.target.value)}
                    placeholder="Bạn muốn đi đâu? (Đà Lạt, Hà Giang...)"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pl-9 pr-3 text-sm"
                  />
                </div>
                <input
                  type="date"
                  aria-label="Ngày đi"
                  value={dateQuery}
                  onChange={(e) => setDateQuery(e.target.value)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm"
                />
                <select
                  aria-label="Độ tuổi"
                  value={ageGroup}
                  onChange={(e) =>
                    setAgeGroup(e.target.value as 'all' | '18-24' | '25-30')
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm"
                >
                  <option value="all">Mọi độ tuổi</option>
                  <option value="18-24">18 – 24 tuổi</option>
                  <option value="25-30">25 – 30 tuổi</option>
                </select>
              </div>

              {/* 5 Travel Styles */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStyle('all')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedStyle === 'all'
                      ? 'bg-[var(--color-ink-900)] text-white'
                      : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)] hover:bg-[var(--color-jade-100)]'
                  }`}
                >
                  Tất cả gu du lịch
                </button>
                {TRAVEL_STYLES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStyle(st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      selectedStyle === st
                        ? 'bg-[var(--color-jade-700)] text-white'
                        : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)] hover:bg-[var(--color-jade-100)]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Advanced checkboxes */}
              <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-[var(--border-subtle)] pt-3 text-xs font-medium text-[var(--color-ink-700)]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={sameGenderOnly}
                    onChange={(e) => setSameGenderOnly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--color-jade-700)]"
                  />
                  Ưu tiên ghép cùng giới ({user.gender})
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--color-jade-700)]"
                  />
                  Chỉ hiện hồ sơ đã xác thực
                </label>
              </div>
            </div>

            {/* Create New Match Form */}
            {showCreateForm && (
              <form
                onSubmit={handleCreatePost}
                className="rounded-2xl border border-[var(--color-sky-500)] bg-white p-6 shadow-md"
              >
                <h3 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Đăng thẻ ghép kèo mới
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={newDest}
                    onChange={(e) => setNewDest(e.target.value)}
                    placeholder="Điểm đến (VD: Đà Lạt)"
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                  <select
                    value={newStyle}
                    onChange={(e) => setNewStyle(e.target.value as TravelStyle)}
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  >
                    {TRAVEL_STYLES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Tên hoạt động (VD: Lên kèo đi Đà Lạt sáng - chiều)"
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    placeholder="Thời gian (VD: Chủ nhật 22/10)"
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={newCost}
                    onChange={(e) => setNewCost(Number(e.target.value))}
                    placeholder="Chi phí dự kiến (VNĐ)"
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={newSplit}
                    onChange={(e) => setNewSplit(e.target.value)}
                    placeholder="Hình thức chia chi phí"
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  />
                  <select
                    value={newCompanionType}
                    onChange={(e) =>
                      setNewCompanionType(
                        e.target.value as 'Toàn bộ chuyến đi' | 'Một phần hành trình',
                      )
                    }
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
                  >
                    <option value="Toàn bộ chuyến đi">Toàn bộ chuyến đi</option>
                    <option value="Một phần hành trình">Một phần hành trình (Part-time)</option>
                  </select>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    Hủy
                  </button>
                  <button type="submit" className="btn-primary px-5 py-2 text-xs">
                    Đăng thẻ lên bảng tin
                  </button>
                </div>
              </form>
            )}

            {/* Match Cards List */}
            {filteredCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-white p-10 text-center">
                <p className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Không tìm thấy kèo phù hợp với bộ lọc hiện tại
                </p>
                <p className="mt-1 text-sm text-[var(--color-ink-500)]">
                  Thử xóa bớt bộ lọc hoặc tự đăng kèo mới để người có cùng lịch trình tìm thấy bạn.
                </p>
              </div>
            ) : (
              <div className="grid gap-5">
                {filteredCards.map((card) => {
                  const isConnected = connectedIds.includes(card.id);
                  return (
                    <article
                      key={card.id}
                      className="card-solomate p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={card.avatar}
                            alt={card.authorName}
                            className="h-12 w-12 rounded-full border border-[var(--color-jade-300)] object-cover"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                                {card.authorName}, {card.age}t
                              </h3>
                              <span className="rounded-full bg-[var(--color-cream-100)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-ink-700)]">
                                {card.gender}
                              </span>
                              <VerifiedBadge verified={card.verified} />
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--color-ink-500)]">
                              {card.destination} · {card.style} · {card.companionType}
                            </p>
                          </div>
                        </div>

                        <CompatibilityPill score={card.compatibility} />
                      </div>

                      <h4 className="font-display mt-4 text-lg font-bold text-[var(--color-ink-900)]">
                        {card.activityTitle}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-700)]">
                        {card.bio}
                      </p>

                      <div className="mt-4 grid gap-2 rounded-xl bg-[var(--bg-canvas)] p-3.5 text-xs text-[var(--color-ink-700)] sm:grid-cols-3">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[var(--color-sky-700)]" />
                          <span>{card.dateLabel}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-[var(--color-jade-700)]" />
                          <span>
                            Đã có {card.joinedCount} · Cần thêm {card.neededCount}
                          </span>
                        </div>
                        <div>
                          Chi phí dự kiến:{' '}
                          <strong className="text-[var(--color-jade-900)]">
                            {formatVND(card.estimatedCost)}
                          </strong>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                        <span className="text-xs font-medium text-[var(--color-sky-800)]">
                          {card.splitNote}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openChatWith({
                                id: card.id,
                                partnerName: card.authorName,
                                partnerAge: card.age,
                                partnerGender: card.gender,
                                verified: card.verified,
                                avatar: card.avatar,
                                tripTitle: `${card.destination} — ${card.activityTitle}`,
                                compatibility: card.compatibility,
                              })
                            }
                            className="btn-secondary px-3.5 py-2 text-xs"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Nhắn tin
                          </button>

                          <button
                            type="button"
                            onClick={() => setFeedbackBanner(toggleConnect(card.id))}
                            className={
                              isConnected
                                ? 'inline-flex items-center gap-1.5 rounded-full border border-[var(--color-sage-300)] bg-[var(--color-sage-100)] px-4 py-2 text-xs font-bold text-[var(--color-sage-700)]'
                                : 'btn-primary px-4 py-2 text-xs'
                            }
                          >
                            {isConnected ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                Đã gửi lời kết nối
                              </>
                            ) : (
                              <>
                                <Send className="h-3.5 w-3.5" />
                                Gửi lời kết nối
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SCHEDULE & PRIVATE TIME MANAGER */
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--color-ink-900)]">
                    Lịch trình theo ngày & Khung giờ riêng tư
                  </h2>
                  <p className="mt-1 text-xs text-[var(--color-ink-700)]">
                    Thành viên khác chỉ thấy trạng thái <strong>“đang bận”</strong> ở các khung giờ riêng tư (màu xanh lá), hoàn toàn không thấy chi tiết hoạt động cá nhân của bạn.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-shared-slot)] px-3 py-1 text-[var(--color-sky-800)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-sky-700)]" />
                    Đi chung
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-private-slot)] px-3 py-1 text-[var(--color-sage-700)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-sage-700)]" />
                    Cá nhân (Riêng tư)
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {scheduleSlots.map((slot) => {
                  const isPrivate = slot.mode === 'private';
                  return (
                    <div
                      key={slot.id}
                      className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                        isPrivate
                          ? 'border-[var(--color-sage-300)] bg-[var(--bg-private-slot)]/75'
                          : 'border-[var(--color-sky-300)] bg-[var(--bg-shared-slot)]/75'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[var(--color-ink-900)]">
                            {slot.hour}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isPrivate
                                ? 'bg-white text-[var(--color-sage-700)]'
                                : 'bg-white text-[var(--color-sky-800)]'
                            }`}
                          >
                            {isPrivate ? (
                              <>
                                <Lock className="h-3 w-3" /> Riêng tư · Người khác thấy “đang bận”
                              </>
                            ) : (
                              <>
                                <Users className="h-3 w-3" /> Khung giờ đi chung
                              </>
                            )}
                          </span>
                        </div>
                        <p className="font-display mt-2 text-sm font-bold text-[var(--color-ink-900)]">
                          {slot.title}
                        </p>
                        {slot.note && (
                          <p className="mt-0.5 text-xs text-[var(--color-ink-700)]">
                            {slot.note}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleScheduleMode(slot.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-ink-900)] hover:bg-[var(--color-cream-100)]"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5" />
                          Đổi sang {isPrivate ? 'Đi chung' : 'Riêng tư'}
                        </button>
                        <button
                          type="button"
                          aria-label="Xóa khung giờ"
                          onClick={() => removeScheduleSlot(slot.id)}
                          className="rounded-xl border border-[var(--border-subtle)] bg-white p-1.5 text-[var(--color-ink-500)] hover:text-[var(--color-sos-600)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <form
              onSubmit={handleAddSlot}
              className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs"
            >
              <h3 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                Thêm khung giờ mới
              </h3>
              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Khung giờ
                  </label>
                  <input
                    type="text"
                    required
                    value={slotHour}
                    onChange={(e) => setSlotHour(e.target.value)}
                    placeholder="VD: 15:00 – 17:00"
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Hoạt động
                  </label>
                  <input
                    type="text"
                    required
                    value={slotTitle}
                    onChange={(e) => setSlotTitle(e.target.value)}
                    placeholder="VD: Thăm người quen / Đi cafe riêng"
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Chế độ hiển thị
                  </label>
                  <select
                    value={slotMode}
                    onChange={(e) =>
                      setSlotMode(e.target.value as 'shared' | 'private')
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                  >
                    <option value="shared">Đi chung (Màu xanh dương)</option>
                    <option value="private">Hoạt động cá nhân (Màu xanh lá)</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary w-full text-xs">
                  Thêm vào lịch trình
                </button>
              </div>
            </form>

            {/* Preview what companion sees */}
            <div className="rounded-2xl border border-[var(--color-sage-300)] bg-[var(--color-sage-100)]/55 p-5">
              <h4 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                Hiển thị với thành viên khác
              </h4>
              <p className="mt-1 text-xs text-[var(--color-ink-700)]">
                Khi người đồng hành xem lịch của bạn:
              </p>
              <ul className="mt-3 space-y-2 text-xs">
                {scheduleSlots.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2"
                  >
                    <span className="font-semibold text-[var(--color-ink-900)]">
                      {s.hour}
                    </span>
                    <span
                      className={
                        s.mode === 'private'
                          ? 'font-semibold text-[var(--color-sage-700)]'
                          : 'text-[var(--color-sky-800)]'
                      }
                    >
                      {s.mode === 'private' ? 'Đang bận (Riêng tư)' : s.title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
