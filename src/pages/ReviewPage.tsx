import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  Coins,
  ShieldCheck,
  ImagePlus,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { JOINED_TRIPS_FOR_REVIEW } from '../data/reviews';
import { VerifiedBadge } from '../components/Badges';

const BEHAVIOR_TAG_OPTIONS = [
  'Đúng giờ',
  'Minh bạch chi tiêu',
  'Tôn trọng ranh giới',
  'Tôn trọng giờ riêng',
  'Hỗ trợ nhiệt tình',
];

function StarInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-[var(--color-ink-700)]">
        {label}
      </span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${label}: ${n} sao`}
            onClick={() => onChange(n)}
            className="p-0.5"
          >
            <Star
              className={`h-4 w-4 ${
                n <= value
                  ? 'fill-[var(--color-amber-600)] text-[var(--color-amber-600)]'
                  : 'text-[var(--color-cream-200)]'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ReviewPage() {
  const { user, reviews, addReview } = useAppState();
  const isVerified = user.isLoggedIn && user.cccdVerified && user.phoneOtpVerified;

  const [tripName, setTripName] = useState(JOINED_TRIPS_FOR_REVIEW[0]);
  const [tourStars, setTourStars] = useState(5);
  const [serviceStars, setServiceStars] = useState(5);
  const [companionStars, setCompanionStars] = useState(5);
  const [comment, setComment] = useState('');
  const [tags, setTags] = useState<string[]>([
    'Đúng giờ',
    'Minh bạch chi tiêu',
    'Tôn trọng ranh giới',
  ]);
  const [attachSamplePhoto, setAttachSamplePhoto] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      setNotice(
        'Quy tắc SoloMate: Chỉ người đã ghép chuyến thật và đã xác thực CCCD mới được gửi bài Review đáng tin.',
      );
      return;
    }
    if (comment.trim().length < 15) {
      setNotice('Vui lòng viết cảm nhận tối thiểu 15 ký tự để tránh spam.');
      return;
    }
    const earned = addReview({
      tripName,
      tourStars,
      serviceStars,
      companionStars,
      comment: comment.trim(),
      behaviorTags: tags,
      image: attachSamplePhoto ? './assets/tours/tour-da-lat.jpg' : undefined,
    });
    setComment('');
    setNotice(
      `Đăng bài trải nghiệm thành công! Bạn được cộng +${earned} xu để đổi ưu đãi giảm giá gói Premium.`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-jade-700)]">
            Review đáng tin & Cộng xu
          </span>
          <h1 className="font-display mt-1 text-2xl font-extrabold text-[var(--color-ink-900)] sm:text-3xl">
            Đánh giá chuyến đi & bạn đồng hành
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-ink-700)]">
            Tập trung đánh giá hành vi thực tế (đúng giờ, minh bạch chi tiêu, tôn trọng ranh giới) để người đi sau kiểm chứng. Mỗi bài viết hợp lệ nhận 10 xu (15 xu khi kèm ảnh).
          </p>
        </div>

        <Link
          to="/khan-cap"
          className="flex items-center gap-3 rounded-2xl border border-[var(--color-amber-100)] bg-[var(--color-amber-100)]/65 px-4 py-3 transition-colors hover:bg-[var(--color-amber-100)]"
        >
          <Coins className="h-5 w-5 text-[var(--color-amber-600)]" />
          <div className="text-xs">
            <p className="font-semibold text-[var(--color-ink-700)]">
              Số dư xu hiện tại · Đổi ưu đãi Premium →
            </p>
            <p className="font-display text-lg font-extrabold text-[var(--color-amber-600)]">
              {user.coins} xu (giảm {formatCoins(user.coins)}đ gói Premium)
            </p>
          </div>
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Write Review Form */}
        <aside className="space-y-5 lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--color-jade-300)] bg-white p-6 shadow-[var(--shadow-soft)]"
          >
            <h2 className="font-display text-lg font-bold text-[var(--color-ink-900)]">
              Viết trải nghiệm chuyến đi
            </h2>

            {!isVerified && (
              <div className="mt-3 rounded-xl border border-[var(--color-sky-300)] bg-[var(--color-sky-100)] p-3 text-xs text-[var(--color-sky-800)]">
                Bạn cần đăng nhập và hoàn tất xác thực CCCD để gửi đánh giá hợp lệ.{' '}
                <Link to="/auth" className="font-bold underline">
                  Xác thực ngay →
                </Link>
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                  Chọn chuyến đi / dịch vụ đã tham gia
                </label>
                <select
                  value={tripName}
                  onChange={(e) => setTripName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                >
                  {JOINED_TRIPS_FOR_REVIEW.map((trip) => (
                    <option key={trip} value={trip}>
                      {trip}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 rounded-xl bg-[var(--bg-canvas)] p-3.5">
                <StarInput
                  label="Chất lượng tour"
                  value={tourStars}
                  onChange={setTourStars}
                />
                <StarInput
                  label="Dịch vụ hỗ trợ"
                  value={serviceStars}
                  onChange={setServiceStars}
                />
                <StarInput
                  label="Bạn đồng hành"
                  value={companionStars}
                  onChange={setCompanionStars}
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[var(--color-ink-700)]">
                  Đánh giá hành vi thực tế
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {BEHAVIOR_TAG_OPTIONS.map((t) => {
                    const active = tags.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleTag(t)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[var(--color-jade-700)] text-white'
                            : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)]'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                  Cảm nhận chi tiết
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm thực tế về lịch trình, chia tiền phòng và sự tôn trọng giờ riêng tư..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-medium text-[var(--color-ink-700)]">
                  <ImagePlus className="h-4 w-4 text-[var(--color-sky-700)]" />
                  Đính kèm ảnh chuyến đi (+5 xu thưởng)
                </span>
                <input
                  type="checkbox"
                  checked={attachSamplePhoto}
                  onChange={(e) => setAttachSamplePhoto(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-jade-700)]"
                />
              </label>

              {notice && (
                <div className="flex items-start gap-2 rounded-xl bg-[var(--color-sage-100)] p-3 text-xs font-medium text-[var(--color-sage-700)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}

              <button type="submit" className="btn-primary w-full text-sm">
                Đăng Review & Nhận xu
              </button>
            </div>
          </form>

          {/* Moderation Rules */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--color-cream-100)] p-5 text-xs leading-relaxed text-[var(--color-ink-700)]">
            <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[var(--color-ink-900)]">
              <Info className="h-4 w-4 text-[var(--color-jade-700)]" />
              Quy tắc kiểm duyệt Review
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Chỉ được review chuyến đi hoặc dịch vụ bạn đã thực sự tham gia.</li>
              <li>Mọi bài viết đều qua bộ lọc kiểm duyệt để tránh spam và thông tin sai sự thật.</li>
              <li>Xu tích luỹ dùng trực tiếp để giảm giá khi mua gói Bảo hiểm SOS Premium.</li>
            </ul>
          </div>
        </aside>

        {/* Right: Verified Reviews List */}
        <div className="space-y-5 lg:col-span-7">
          {reviews.map((rev) => (
            <article key={rev.id} className="card-solomate p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                      {rev.authorName}, {rev.authorAge} tuổi
                    </h3>
                    <span className="text-xs text-[var(--color-ink-500)]">
                      · {rev.authorCity}
                    </span>
                    <VerifiedBadge verified={rev.verified} />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[var(--color-sky-800)]">
                    Đã tham gia: {rev.tripName} · {rev.createdAt}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-amber-100)] px-3 py-1 text-xs font-bold text-[var(--color-amber-600)]">
                  <Coins className="h-3.5 w-3.5" /> +{rev.coinsEarned} xu
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--color-ink-700)]">
                <span>Tour: <strong>{rev.tourStars}/5★</strong></span>
                <span>Dịch vụ: <strong>{rev.serviceStars}/5★</strong></span>
                <span>Bạn đồng hành: <strong>{rev.companionStars}/5★</strong></span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-900)]">
                “{rev.comment}”
              </p>

              {rev.image && (
                <img
                  src={rev.image}
                  alt={rev.tripName}
                  className="mt-4 h-44 w-full rounded-2xl object-cover sm:w-72"
                />
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {rev.behaviorTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--color-jade-100)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-jade-900)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-sage-700)]">
                  <ShieldCheck className="h-3.5 w-3.5" /> {rev.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatCoins(coins: number): string {
  return (coins * 1000).toLocaleString('vi-VN');
}
