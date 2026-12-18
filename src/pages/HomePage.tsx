import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Plane,
  Train,
  BedDouble,
  Compass,
  CarTaxiFront,
  Utensils,
  FerrisWheel,
  Search,
  MapPin,
  Calendar,
  Users,
  ShieldCheck,
  Wallet,
  BellRing,
  Clock,
  SlidersHorizontal,
  Star,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { FEATURED_TOURS } from '../data/tours';
import {
  DESTINATIONS_SHOWCASE,
  PARTNER_ATTRACTIONS,
  PARTNER_DINING,
  TRAVEL_PARTNERS,
} from '../data/bookings';
import { INITIAL_REVIEWS } from '../data/reviews';
import { formatVND } from '../utils/compatibility';
import { VerifiedBadge } from '../components/Badges';
import { PartnerLogo } from '../components/PartnerLogo';

type SearchTab = 'tour' | 'flight' | 'train' | 'taxi' | 'hotel' | 'dining' | 'attraction';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Đăng ký & xác thực tài khoản',
    desc: 'Xác thực số điện thoại chính chủ và giấy tờ tùy thân để nhận nhãn “Đã xác thực” trước khi kết nối.',
  },
  {
    step: '02',
    title: 'Lọc bạn đồng hành & đặt vé',
    desc: 'Tìm người cùng điểm đến, ngày đi, độ tuổi, ngân sách hoặc đặt vé máy bay, tàu xe, phòng ở ghép -50%.',
  },
  {
    step: '03',
    title: 'Thống nhất lịch trình & giờ riêng',
    desc: 'Xem bảng kỳ vọng, mức độ tương thích và tự cài đặt khung giờ đi chung hoặc hoạt động riêng tư.',
  },
  {
    step: '04',
    title: 'Lên đường an tâm 24/7',
    desc: 'Chia sẻ chi phí minh bạch và kích hoạt gói bảo hiểm khẩn cấp SOS khi cần hỗ trợ suốt chuyến đi.',
  },
];

const USPS = [
  {
    icon: Wallet,
    title: 'Tiết kiệm 50% tiền phòng khi ở ghép hai người',
    desc: 'Ví dụ phòng 600.000đ/đêm: đi hai đêm một mình tốn 1.200.000đ, ở ghép chỉ còn 600.000đ/người.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Lọc bạn đồng hành theo 6 tiêu chí',
    desc: 'Điểm đến, thời gian, độ tuổi, giới tính, ngân sách và phong cách du lịch giúp bạn chọn đúng người trước khi đi.',
  },
  {
    icon: Users,
    title: 'Biết rõ nhóm trước khi tham gia',
    desc: 'Hiển thị rõ số thành viên đã tham gia, số chỗ còn trống, độ tuổi, chi phí dự kiến và độ tương thích.',
  },
  {
    icon: ShieldCheck,
    title: 'Thêm lớp an tâm cho mỗi chuyến đi',
    desc: 'Hồ sơ đã xác thực, đội hỗ trợ SoloMate 24/7 chủ động liên hệ người thân, kết nối cứu hộ gần nhất kèm GPS thiết bị khi bấm SOS.',
  },
  {
    icon: Clock,
    title: 'Đi chung mà vẫn tự do',
    desc: 'Chủ động tách nhóm vào khung giờ riêng tư để mỗi người luôn giữ nhịp trải nghiệm của riêng mình.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [searchTab, setSearchTab] = useState<SearchTab>('tour');
  const [queryText, setQueryText] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [travelStyle, setTravelStyle] = useState('');

  const [partnerCategory, setPartnerCategory] = useState<string>('Tất cả');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = encodeURIComponent(queryText.trim());
    if (searchTab === 'tour') {
      navigate(`/ghep-keo${q ? `?tour=${q}` : ''}`);
    } else {
      navigate(`/dat-ve?tab=${searchTab}${q ? `&q=${q}` : ''}`);
    }
  };

  return (
    <div className="bg-[#F8FAFB]">
      {/* AGODA-STYLE HERO BANNER + OVERLAPPING MULTI-TAB SEARCH */}
      <section className="relative">
        <div className="relative min-h-[340px] w-full overflow-hidden bg-[#17363F] sm:min-h-[390px]">
          <img
            src="./assets/hero/hero-banner-real.jpg"
            alt="Cảnh sắc biển đảo Việt Nam — SoloMate"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E272E]/75 via-[#17363F]/65 to-[#0E272E]/85" />

          <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-12 text-center text-white sm:px-6 sm:pb-28 sm:pt-14">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-xs">
              <Compass className="h-3.5 w-3.5 text-[#9DC6BD]" />
              SOLO TRAVEL COMMUNITY · ĐẶT VÉ & GHÉP BẠN ĐỒNG HÀNH
            </span>

            <h1 className="font-display mx-auto mt-3 max-w-3xl text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
              SoloMate - Đi một mình, không đi lẻ loi
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              Tìm bạn đồng hành cùng gu, cùng lịch trình — kết hợp đặt vé máy bay, tàu hỏa, xe khách và phòng ở ghép tiết kiệm 50% chi phí.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-white/95">
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 transition-colors hover:bg-white/20"
              >
                <ShieldCheck className="h-4 w-4 text-[#9DC6BD]" />
                Hồ sơ xác thực SĐT & CCCD
              </Link>
              <Link
                to="/dat-ve?tab=hotel"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 transition-colors hover:bg-white/20"
              >
                <Wallet className="h-4 w-4 text-[#A7CCE6]" />
                Chia sẻ tiền phòng giảm 50%
              </Link>
              <Link
                to="/khan-cap"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 transition-colors hover:bg-white/20"
              >
                <BellRing className="h-4 w-4 text-[#F8B4B4]" />
                Hỗ trợ khẩn cấp SOS 24/7 (Premium)
              </Link>
            </div>
          </div>
        </div>

        {/* Overlapping White Multi-Tab Search Bar */}
        <div className="relative z-20 mx-auto -mt-16 max-w-6xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-[0_20px_50px_-15px_rgba(15,41,46,0.22)]">
            {/* Search Category Tabs */}
            <div
              role="tablist"
              aria-label="Loại hình tìm kiếm"
              className="flex justify-start overflow-x-auto border-b border-[var(--border-subtle)] bg-[#F8FAFB] px-2 pt-2 lg:justify-center lg:gap-0.5 lg:overflow-x-visible"
            >
              {[
                { id: 'tour', label: 'Ghép chuyến', icon: Users },
                { id: 'flight', label: 'Vé máy bay', icon: Plane },
                { id: 'train', label: 'Tàu & Xe khách', icon: Train },
                { id: 'taxi', label: 'Taxi ghép', icon: CarTaxiFront },
                { id: 'hotel', label: 'Khách sạn & Homestay', icon: BedDouble },
                { id: 'dining', label: 'Ăn uống', icon: Utensils },
                { id: 'attraction', label: 'Khu vui chơi', icon: FerrisWheel },
              ].map((t) => {
                const Icon = t.icon;
                const active = searchTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSearchTab(t.id as SearchTab)}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-bold transition-colors sm:px-3.5 sm:text-[13px] ${
                      active
                        ? 'border-[var(--color-sky-700)] bg-white text-[var(--color-sky-800)]'
                        : 'border-transparent text-[var(--color-ink-700)] hover:text-[var(--color-ink-900)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="grid gap-3 p-4 sm:p-5 md:grid-cols-12"
            >
              <div className="relative md:col-span-5">
                <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-[var(--color-jade-700)]" />
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder={
                    searchTab === 'flight'
                      ? 'Nhập điểm bay (VD: Phú Quốc, Đà Nẵng, Đà Lạt...)'
                      : searchTab === 'train'
                        ? 'Tuyến tàu / xe (VD: Hà Nội, Huế, Sapa, Đà Lạt...)'
                        : searchTab === 'taxi'
                          ? 'Tuyến taxi sân bay / điểm đến (VD: Nội Bài, Đà Nẵng, Phú Quốc...)'
                          : searchTab === 'dining'
                            ? 'Tìm nhà hàng, đặc sản (VD: Đà Nẵng, Đà Lạt, Hội An...)'
                            : searchTab === 'attraction'
                              ? 'Tìm khu vui chơi, cáp treo, show (VD: Bà Nà, VinWonders...)'
                              : 'Bạn muốn đi đâu? (Tà Xùa, Hà Giang, Phú Quốc...)'
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] py-3 pl-10 pr-3 text-sm font-medium text-[var(--color-ink-900)]"
                />
              </div>

              <div className="relative md:col-span-3">
                <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--color-sky-700)]" />
                <input
                  type="date"
                  aria-label="Ngày khởi hành"
                  value={departDate}
                  onChange={(e) => setDepartDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] py-3 pl-10 pr-3 text-sm text-[var(--color-ink-900)]"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  aria-label="Gu du lịch hoặc hạng chỗ"
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-3 py-3 text-sm text-[var(--color-ink-900)]"
                >
                  <option value="">Tất cả gu đi</option>
                  <option value="Trekking săn mây">Trekking săn mây</option>
                  <option value="Phượt khám phá">Phượt khám phá</option>
                  <option value="Nghỉ dưỡng biển">Nghỉ dưỡng biển</option>
                  <option value="Văn hoá và ẩm thực">Văn hoá & ẩm thực</option>
                  <option value="Chữa lành cuối tuần">Chữa lành</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="flex h-full w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-sky-700)] px-5 py-3 font-display text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--color-sky-800)]"
                >
                  <Search className="h-4 w-4" />
                  <span>TÌM KIẾM</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* AGODA-STYLE 3-CARD PROMO DEALS STRIP */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink-900)] sm:text-2xl">
            Ưu đãi nổi bật dành cho người đi một mình
          </h2>
          <Link
            to="/dat-ve"
            className="text-xs font-bold text-[var(--color-sky-800)] hover:underline sm:text-sm"
          >
            Xem tất cả ưu đãi →
          </Link>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-3">
          <Link
            to="/dat-ve?tab=hotel"
            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--color-jade-500)] hover:shadow-md"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[var(--color-jade-100)]">
              <img
                src="./assets/graphics/promo-room-share.png"
                alt="Ở ghép phòng đôi — Chia đôi chi phí"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#1C4D46]/90 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                TIẾT KIỆM 50%
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-ink-900)] sm:text-lg">
                  Ở ghép phòng đôi — Chia đôi chi phí
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-700)]">
                  Phòng 600.000đ/đêm ở 2 đêm chỉ còn 600.000đ/người với 2 giường đơn tách biệt.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-jade-700)] group-hover:underline">
                Tìm phòng ở ghép <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/dat-ve?tab=taxi"
            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--color-sky-500)] hover:shadow-md"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[var(--color-sky-100)]">
              <img
                src="./assets/graphics/promo-transport-share.png"
                alt="Đặt vé cùng chuyến & chia xe trung chuyển"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#1E4B6D]/90 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                MÁY BAY · TÀU · TAXI GHÉP
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-ink-900)] sm:text-lg">
                  Đặt vé cùng chuyến & chia xe trung chuyển
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-700)]">
                  Xem trước số thành viên cùng chuyến bay hoặc khoang tàu để ghép taxi về điểm hẹn.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-sky-700)] group-hover:underline">
                Đặt vé & taxi ghép <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/khan-cap"
            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--color-sos-600)]/45 hover:shadow-md"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[var(--color-cream-100)]">
              <img
                src="./assets/graphics/promo-safety-sos.png"
                alt="Gói bảo vệ SOS Premium 50.000đ/ngày"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#C83E3E]/95 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                AN TOÀN CHUYẾN ĐI
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--color-ink-900)] sm:text-lg">
                  Gói bảo vệ SOS Premium 50.000đ/ngày
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-700)]">
                  Đội hỗ trợ SoloMate 24/7 chủ động liên hệ người thân, kết nối cơ sở cứu hộ gần nhất kèm tọa độ GPS từ thiết bị khi bấm SOS.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-sos-600)] group-hover:underline">
                Tìm hiểu gói Premium <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* AGODA-STYLE DESTINATIONS SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--color-ink-900)] sm:text-2xl">
              Điểm đến được yêu thích tại Việt Nam
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-500)] sm:text-sm">
              Chọn điểm đến để xem ngay các nhóm đang mở ghép và vé di chuyển phù hợp
            </p>
          </div>
          <Link
            to="/goi-y-lich-trinh"
            className="text-xs font-bold text-[var(--color-sky-800)] hover:underline sm:text-sm"
          >
            Khám phá 15 lịch trình di sản →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {DESTINATIONS_SHOWCASE.map((dest) => (
            <Link
              key={dest.name}
              to={
                dest.tourSlug
                  ? `/tour/${dest.tourSlug}`
                  : `/ghep-keo?tour=${encodeURIComponent(dest.name)}`
              }
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <h3 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                  {dest.name}
                </h3>
                <p className="text-[11px] text-[var(--color-ink-500)]">
                  {dest.tripsCount} nhóm đang mở
                </p>
                <p className="mt-1 text-xs font-bold tabular-nums text-[var(--color-jade-900)]">
                  Từ {formatVND(dest.startingPrice)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED TOURS — AGODA PROPERTY CARD LAYOUT */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-jade-700)]">
              Chuyến đi đang mở ghép
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--color-ink-900)] sm:text-3xl">
              Lịch trình chọn lọc đang tìm thêm bạn đồng hành
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-ink-700)]">
              Minh bạch chi phí đã bao gồm và chưa bao gồm, lịch trình chi tiết từng ngày và hồ sơ thành viên đã tham gia.
            </p>
          </div>
          <Link
            to="/ghep-keo"
            className="btn-secondary px-4 py-2 text-xs sm:text-sm"
          >
            Xem tất cả thẻ ghép kèo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {FEATURED_TOURS.map((tour) => (
            <article
              key={tour.slug}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:border-[var(--color-sky-300)] hover:shadow-md sm:flex-row"
            >
              <div className="relative shrink-0 sm:w-56">
                <img
                  src={tour.image}
                  alt={tour.title}
                  loading="lazy"
                  className="h-48 w-full object-cover sm:h-full"
                />
                <span className="absolute left-2.5 top-2.5 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[var(--color-jade-900)] shadow-xs">
                  {tour.style}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--color-sky-800)]">
                        {tour.tagline}
                      </p>
                      <h3 className="font-display mt-0.5 text-lg font-bold text-[var(--color-ink-900)]">
                        {tour.title}
                      </h3>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-block rounded-lg bg-[var(--color-sky-700)] px-2 py-0.5 font-display text-xs font-extrabold text-white">
                        {tour.ratingScore}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[var(--color-ink-500)]">
                        {tour.reviewCount} đánh giá
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs text-[var(--color-ink-700)]">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
                      <span>{tour.destination}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[var(--color-sky-700)]" />
                      <span>
                        Đã có <strong>{tour.joinedCount}</strong> · Cần thêm{' '}
                        <strong className="text-[#E12D2D]">{tour.neededCount}</strong> · Tuổi {tour.ageRange}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--color-sage-100)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-sage-700)]">
                      <Sparkles className="h-2.5 w-2.5" /> Giá ghép nhóm
                    </span>
                    <div className="mt-0.5 flex items-baseline gap-1.5">
                      <span className="font-display text-lg font-extrabold tabular-nums text-[#E12D2D]">
                        {formatVND(tour.estimatedCost)}
                      </span>
                      <span className="text-[11px] tabular-nums text-[var(--color-ink-500)] line-through">
                        {formatVND(tour.soloRoomCost)}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/tour/${tour.slug}`}
                    className="rounded-xl bg-[var(--color-jade-700)] px-4 py-2 font-display text-xs font-bold text-white transition-colors hover:bg-[var(--color-jade-900)]"
                  >
                    Xem chi tiết →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* DINING & THEME PARKS QUICK SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-sky-800)]">
              Ăn uống & Khu vui chơi đối tác
            </span>
            <h2 className="font-display mt-1 text-xl font-bold text-[var(--color-ink-900)] sm:text-2xl">
              Trải nghiệm ẩm thực địa phương & vé vui chơi ưu đãi
            </h2>
          </div>
          <Link
            to="/dat-ve?tab=attraction"
            className="text-xs font-bold text-[var(--color-sky-800)] hover:underline sm:text-sm"
          >
            Xem tất cả nhà hàng & vé vui chơi →
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNER_ATTRACTIONS.slice(0, 2).map((att) => (
            <Link
              key={att.id}
              to="/dat-ve?tab=attraction"
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={att.image}
                  alt={att.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-lg bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[var(--color-ink-900)]">
                  {att.category}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <PartnerLogo partnerId={att.partnerId} size="sm" />
                  <span className="text-xs font-semibold text-[var(--color-ink-500)]">
                    {att.destination}
                  </span>
                </div>
                <h3 className="font-display mt-2 line-clamp-2 text-sm font-bold text-[var(--color-ink-900)]">
                  {att.title}
                </h3>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="font-display text-base font-extrabold tabular-nums text-[#E12D2D]">
                    {formatVND(att.soloMatePrice)}
                  </span>
                  <span className="text-xs tabular-nums text-[var(--color-ink-500)] line-through">
                    {formatVND(att.originalPrice)}
                  </span>
                </div>
              </div>
            </Link>
          ))}

          {PARTNER_DINING.slice(0, 2).map((din) => (
            <Link
              key={din.id}
              to="/dat-ve?tab=dining"
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={din.image}
                  alt={din.restaurantName}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-lg bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[var(--color-jade-900)]">
                  Ẩm thực đối tác
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <PartnerLogo partnerId={din.partnerId} size="sm" />
                  <span className="text-xs font-semibold text-[var(--color-ink-500)]">
                    {din.destination}
                  </span>
                </div>
                <h3 className="font-display mt-2 line-clamp-2 text-sm font-bold text-[var(--color-ink-900)]">
                  {din.restaurantName}
                </h3>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="font-display text-base font-extrabold tabular-nums text-[#E12D2D]">
                    {formatVND(din.soloMatePrice)}
                  </span>
                  <span className="text-xs tabular-nums text-[var(--color-ink-500)] line-through">
                    {formatVND(din.originalPrice)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS + MODERN EDITORIAL ILLUSTRATION */}
      <section
        id="hoat-dong"
        className="border-y border-[var(--border-subtle)] bg-white py-14"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <img
              src="./assets/hero/hero-graphic.png"
              alt="Minh họa cộng đồng SoloMate kết nối bạn đồng hành"
              className="w-full rounded-3xl border border-[var(--border-subtle)] shadow-sm"
            />
          </div>
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-sky-800)]">
              Quy trình 4 bước đơn giản
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--color-ink-900)] sm:text-3xl">
              SoloMate hoạt động thế nào?
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[#F8FAFB] p-5"
                >
                  <span className="font-display inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-jade-700)] text-xs font-extrabold text-white">
                    {item.step}
                  </span>
                  <h3 className="font-display mt-3 text-sm font-bold text-[var(--color-ink-900)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-700)]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* USPs */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-jade-700)]">
              Lợi ích khi đồng hành cùng SoloMate
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-[var(--color-ink-900)] sm:text-3xl">
              Vì sao hơn 12.000 người đi một mình chọn SoloMate?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-700)]">
              Không chỉ đặt vé và phòng dễ dàng như một sàn du lịch hiện đại, SoloMate giúp bạn chọn đúng người đồng hành hợp nhịp mà vẫn giữ trọn không gian riêng tư.
            </p>
            <div className="mt-6 rounded-2xl border border-[var(--color-sky-300)] bg-[var(--color-sky-100)]/60 p-5">
              <p className="font-display text-sm font-semibold italic text-[var(--color-ink-900)]">
                “Hành trình của bạn, người đồng hành do bạn chọn.”
              </p>
              <Link to="/ghep-keo" className="btn-primary mt-4 text-xs sm:text-sm">
                Tìm chuyến đi phù hợp <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {USPS.map((usp, index) => {
              const Icon = usp.icon;
              return (
                <div
                  key={usp.title}
                  className={`rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs ${
                    index === 0 ? 'sm:col-span-2 bg-[var(--color-sage-100)]/45' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-jade-100)] text-[var(--color-jade-700)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                        {usp.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-700)]">
                        {usp.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-[var(--border-subtle)] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-jade-700)]">
                Trải nghiệm thực tế
              </span>
              <h2 className="font-display mt-1 text-2xl font-bold text-[var(--color-ink-900)] sm:text-3xl">
                Đánh giá từ cộng đồng SoloMate
              </h2>
            </div>
            <Link
              to="/review"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-sky-800)] hover:underline"
            >
              Xem tất cả & viết đánh giá nhận xu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {INITIAL_REVIEWS.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[#F8FAFB] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-[var(--color-amber-600)]">
                      {Array.from({ length: rev.tourStars }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <VerifiedBadge verified={rev.verified} />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-900)]">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--color-ink-700)]">
                  <div>
                    <p className="font-display font-bold text-[var(--color-ink-900)]">
                      {rev.authorName}, {rev.authorAge} tuổi
                    </p>
                    <p className="text-[var(--color-ink-500)]">{rev.authorCity}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-jade-700)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã xác thực chuyến đi
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PARTNER ECOSYSTEM STRIP AT BOTTOM OF HOMEPAGE */}
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--color-ink-900)] sm:text-lg">
                Hệ sinh thái {TRAVEL_PARTNERS.length} đối tác du lịch liên kết toàn quốc
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-ink-500)]">
                Hàng không · Tàu xe · Taxi ghép chuyến · Khách sạn & Homestay · Nhà hàng · Khu vui chơi
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Tất cả',
                'Hàng không',
                'Tàu hỏa & Xe khách',
                'Taxi & Xe ghép',
                'Khách sạn & Resort',
                'Nhà hàng & Ẩm thực',
                'Khu vui chơi & Show',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPartnerCategory(cat)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                    partnerCategory === cat
                      ? 'bg-[var(--color-sky-700)] text-white'
                      : 'bg-[#F8FAFB] text-[var(--color-ink-700)] hover:bg-[var(--color-jade-100)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {TRAVEL_PARTNERS.filter(
              (p) => partnerCategory === 'Tất cả' || p.category === partnerCategory,
            ).map((p) => (
              <Link
                key={p.id}
                to="/dat-ve"
                title={`${p.name} — ${p.perk}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-2.5 py-1.5 transition-colors hover:border-[var(--color-sky-500)] hover:bg-white"
              >
                <PartnerLogo partnerId={p.id} size="sm" />
                <div className="text-left">
                  <span className="block text-xs font-bold text-[var(--color-ink-900)]">
                    {p.name}
                  </span>
                  <span className="block text-[10px] text-[var(--color-ink-500)]">
                    {p.perk}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
