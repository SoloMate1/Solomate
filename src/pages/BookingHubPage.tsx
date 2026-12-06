import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plane,
  Train,
  CarTaxiFront,
  BedDouble,
  Utensils,
  FerrisWheel,
  Users,
  Clock,
  CheckCircle2,
  Coins,
  MapPin,
  ArrowRight,
  SlidersHorizontal,
  Star,
  MessageCircle,
} from 'lucide-react';
import {
  PARTNER_ATTRACTIONS,
  PARTNER_DINING,
  PARTNER_HOTELS,
  PARTNER_TAXIS,
  PARTNER_TICKETS,
  TRAVEL_PARTNERS,
} from '../data/bookings';
import { PartnerLogo } from '../components/PartnerLogo';
import { formatVND } from '../utils/compatibility';
import { useAppState } from '../context/AppStateContext';
import type {
  AttractionOffer,
  DiningOffer,
  HotelStay,
  PartnerOffer,
  TaxiOffer,
} from '../types';

type HubTab =
  | 'all'
  | 'flight'
  | 'train'
  | 'taxi'
  | 'hotel'
  | 'dining'
  | 'attraction';

export function BookingHubPage() {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as HubTab) || 'all';
  const initialDest = searchParams.get('q') || '';

  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [searchText, setSearchText] = useState(initialDest);
  const [partnerFilter, setPartnerFilter] = useState<string>('all');
  const [stayTypeFilter, setStayTypeFilter] = useState<
    'all' | 'Homestay' | 'Khách sạn' | 'Resort'
  >('all');
  const [onlyWithCompanions, setOnlyWithCompanions] = useState(false);
  const [sortBy, setSortBy] = useState<'price-asc' | 'companions-desc'>(
    'price-asc',
  );
  const [roomShareMap, setRoomShareMap] = useState<Record<string, boolean>>({});
  const [taxiShareMap, setTaxiShareMap] = useState<Record<string, boolean>>({});
  const [useCoinsMap, setUseCoinsMap] = useState<Record<string, boolean>>({});
  const [bookedToast, setBookedToast] = useState<string | null>(null);

  const { user, addBooking, setBookingsDrawerOpen, openChatWith } = useAppState();
  const q = searchText.trim().toLowerCase();

  const filteredTickets = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'flight' && activeTab !== 'train')
      return [];
    return PARTNER_TICKETS.filter((t) => {
      if (activeTab === 'flight' && t.kind !== 'flight') return false;
      if (activeTab === 'train' && t.kind !== 'train' && t.kind !== 'bus')
        return false;
      if (partnerFilter !== 'all' && t.partnerId !== partnerFilter) return false;
      if (onlyWithCompanions && t.companionsOnRoute <= 0) return false;
      if (q) {
        const hit =
          t.from.toLowerCase().includes(q) ||
          t.to.toLowerCase().includes(q) ||
          t.partnerName.toLowerCase().includes(q) ||
          t.code.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    }).sort((a, b) =>
      sortBy === 'price-asc'
        ? a.price - b.price
        : b.companionsOnRoute - a.companionsOnRoute,
    );
  }, [activeTab, partnerFilter, onlyWithCompanions, q, sortBy]);

  const filteredTaxis = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'taxi') return [];
    return PARTNER_TAXIS.filter((tx) => {
      if (partnerFilter !== 'all' && tx.partnerId !== partnerFilter) return false;
      if (q) {
        const hit =
          tx.route.toLowerCase().includes(q) ||
          tx.city.toLowerCase().includes(q) ||
          tx.partnerName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [activeTab, partnerFilter, q]);

  const filteredHotels = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'hotel') return [];
    return PARTNER_HOTELS.filter((h) => {
      if (stayTypeFilter !== 'all' && h.stayType !== stayTypeFilter) return false;
      if (q) {
        const hit =
          h.name.toLowerCase().includes(q) ||
          h.destination.toLowerCase().includes(q) ||
          h.partnerName.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [activeTab, stayTypeFilter, q]);

  const filteredDining = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'dining') return [];
    return PARTNER_DINING.filter((d) => {
      if (partnerFilter !== 'all' && d.partnerId !== partnerFilter) return false;
      if (q) {
        const hit =
          d.restaurantName.toLowerCase().includes(q) ||
          d.destination.toLowerCase().includes(q) ||
          d.cuisine.toLowerCase().includes(q) ||
          d.comboTitle.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [activeTab, partnerFilter, q]);

  const filteredAttractions = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'attraction') return [];
    return PARTNER_ATTRACTIONS.filter((a) => {
      if (partnerFilter !== 'all' && a.partnerId !== partnerFilter) return false;
      if (q) {
        const hit =
          a.title.toLowerCase().includes(q) ||
          a.destination.toLowerCase().includes(q) ||
          a.partnerName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [activeTab, partnerFilter, q]);

  const handleBookTicket = (ticket: PartnerOffer) => {
    const applyCoins = Boolean(useCoinsMap[ticket.id]) && user.coins > 0;
    const coinsToUse = applyCoins ? Math.min(user.coins, 20) : 0;
    const discount = coinsToUse * 1000;
    const total = Math.max(0, ticket.price - discount);

    const category =
      ticket.kind === 'flight'
        ? 'Vé máy bay'
        : ticket.kind === 'train'
          ? 'Vé tàu hỏa'
          : 'Vé xe khách';

    const booking = addBooking(
      {
        category,
        title: `${ticket.from} → ${ticket.to} (${ticket.code})`,
        subtitle: `${ticket.departureTime} - ${ticket.arrivalTime} · ${ticket.seatClass}`,
        partnerName: ticket.partnerName,
        dateLabel: 'Khởi hành theo lịch chọn',
        totalPrice: total,
        discountApplied: discount,
      },
      coinsToUse,
    );
    setBookedToast(
      `Đã giữ chỗ ${category} (${booking.bookingCode}) cùng ${ticket.partnerName}!`,
    );
  };

  const handleBookTaxi = (taxi: TaxiOffer) => {
    const isShared = taxiShareMap[taxi.id] ?? true;
    const price = isShared ? taxi.perPersonPrice : taxi.fullRidePrice;
    const saved = isShared ? taxi.fullRidePrice - taxi.perPersonPrice : 0;
    const booking = addBooking({
      category: 'Taxi ghép chuyến',
      title: `${taxi.partnerName} · ${taxi.route}`,
      subtitle: isShared
        ? `Đi ghép ${taxi.splitSeats} người · ${taxi.vehicleType}`
        : `Đặt trọn xe riêng · ${taxi.vehicleType}`,
      partnerName: taxi.partnerName,
      dateLabel: 'Đón theo giờ hạ cánh / điểm hẹn',
      totalPrice: price,
      discountApplied: 0,
      sharedRoomSaved: saved,
    });
    setBookedToast(
      `Đã đặt ${taxi.partnerName} (Mã ${booking.bookingCode}) — ${formatVND(price)}!`,
    );
  };

  const handleBookHotel = (hotel: HotelStay) => {
    const isShared = roomShareMap[hotel.id] ?? true;
    const nights = 2;
    const unitPrice = isShared
      ? hotel.sharedPricePerNight
      : hotel.fullRoomPricePerNight;
    const subtotal = unitPrice * nights;
    const savedByShare = isShared
      ? (hotel.fullRoomPricePerNight - hotel.sharedPricePerNight) * nights
      : 0;

    const booking = addBooking({
      category: 'Khách sạn & Homestay',
      title: `${hotel.name} (${nights} đêm)`,
      subtitle: isShared
        ? `${hotel.stayType} · Ở ghép phòng đôi 2 giường riêng (-50%)`
        : `${hotel.stayType} · Đặt nguyên phòng riêng tư`,
      partnerName: hotel.partnerName,
      dateLabel: '2 đêm cuối tuần',
      totalPrice: subtotal,
      discountApplied: 0,
      sharedRoomSaved: savedByShare,
    });
    setBookedToast(
      `Đã giữ chỗ tại ${hotel.name} (Mã ${booking.bookingCode})!`,
    );
  };

  const handleBookDining = (item: DiningOffer) => {
    const booking = addBooking({
      category: 'Nhà hàng & Ẩm thực',
      title: item.restaurantName,
      subtitle: item.comboTitle,
      partnerName: item.partnerName,
      dateLabel: 'Giữ bàn & voucher 30 ngày',
      totalPrice: item.soloMatePrice,
      discountApplied: item.originalPrice - item.soloMatePrice,
    });
    setBookedToast(
      `Đã nhận voucher ẩm thực ${item.partnerName} (Mã ${booking.bookingCode})!`,
    );
  };

  const handleBookAttraction = (item: AttractionOffer) => {
    const booking = addBooking({
      category: 'Vé khu vui chơi',
      title: item.title,
      subtitle: `${item.category} · ${item.openHours}`,
      partnerName: item.partnerName,
      dateLabel: 'Vé điện tử QR linh hoạt ngày đi',
      totalPrice: item.soloMatePrice,
      discountApplied: item.originalPrice - item.soloMatePrice,
    });
    setBookedToast(
      `Đã xuất vé ${item.title} (Mã ${booking.bookingCode})!`,
    );
  };

  const totalResults =
    filteredTickets.length +
    filteredTaxis.length +
    filteredHotels.length +
    filteredDining.length +
    filteredAttractions.length;

  return (
    <div className="bg-[#F8FAFB]">
      {/* Top Booking Header */}
      <section className="border-b border-[var(--border-subtle)] bg-[#1A3942] py-6 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-xl font-extrabold sm:text-2xl">
                Sàn đặt vé, taxi, lưu trú, ẩm thực & khu vui chơi
              </h1>
              <p className="mt-1 text-xs text-white/80 sm:text-sm">
                Kết nối {TRAVEL_PARTNERS.length}+ đối tác uy tín toàn quốc — đặt dịch vụ kèm ghép xe, ghép bàn ăn và chia đôi tiền phòng tiết kiệm 50%.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBookingsDrawerOpen(true)}
              className="rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/25"
            >
              Xem đơn đặt chỗ của tôi →
            </button>
          </div>

          {/* 7 Category Tabs */}
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Tất cả đối tác', icon: SlidersHorizontal },
              { id: 'flight', label: 'Vé máy bay', icon: Plane },
              { id: 'train', label: 'Tàu hỏa & Xe khách', icon: Train },
              { id: 'taxi', label: 'Taxi & Xe ghép', icon: CarTaxiFront },
              { id: 'hotel', label: 'Khách sạn & Homestay', icon: BedDouble },
              { id: 'dining', label: 'Nhà hàng & Ẩm thực', icon: Utensils },
              { id: 'attraction', label: 'Khu vui chơi & Show', icon: FerrisWheel },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as HubTab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all sm:text-[13px] ${
                    active
                      ? 'bg-white text-[var(--color-ink-900)] shadow-md'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {bookedToast && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-sage-300)] bg-[var(--color-sage-100)] px-4 py-3 text-sm font-medium text-[var(--color-sage-700)]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {bookedToast}
            </span>
            <button
              type="button"
              onClick={() => setBookingsDrawerOpen(true)}
              className="text-xs font-bold underline"
            >
              Mở Đặt chỗ của tôi →
            </button>
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-12">
          {/* Left Filter Rail */}
          <aside className="space-y-5 lg:col-span-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs">
              <h2 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                Tìm kiếm & Lọc dịch vụ
              </h2>

              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-700)]">
                    Điểm đến / Tên đối tác
                  </label>
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Đà Lạt, Xanh SM, Vinpearl, Bà Nà..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-3 py-2 text-sm"
                  />
                </div>

                {(activeTab === 'all' || activeTab === 'hotel') && (
                  <div>
                    <label className="mb-1.5 block font-semibold text-[var(--color-ink-700)]">
                      Loại hình lưu trú
                    </label>
                    <select
                      value={stayTypeFilter}
                      onChange={(e) =>
                        setStayTypeFilter(
                          e.target.value as
                            | 'all'
                            | 'Homestay'
                            | 'Khách sạn'
                            | 'Resort',
                        )
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-3 py-2 text-sm"
                    >
                      <option value="all">Tất cả (Homestay, Khách sạn, Resort)</option>
                      <option value="Homestay">Homestay cộng đồng</option>
                      <option value="Khách sạn">Khách sạn tiêu chuẩn</option>
                      <option value="Resort">Resort nghỉ dưỡng</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-700)]">
                    Chọn đối tác cụ thể
                  </label>
                  <select
                    value={partnerFilter}
                    onChange={(e) => setPartnerFilter(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-3 py-2 text-sm"
                  >
                    <option value="all">Tất cả ({TRAVEL_PARTNERS.length} đối tác)</option>
                    {TRAVEL_PARTNERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-semibold text-[var(--color-ink-700)]">
                    Sắp xếp vé di chuyển
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(
                        e.target.value as 'price-asc' | 'companions-desc',
                      )
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#F8FAFB] px-3 py-2 text-sm"
                  >
                    <option value="price-asc">Giá thấp đến cao</option>
                    <option value="companions-desc">
                      Nhiều bạn đồng hành đi cùng nhất
                    </option>
                  </select>
                </div>

                <label className="flex cursor-pointer items-center gap-2 border-t border-[var(--border-subtle)] pt-3 font-medium text-[var(--color-ink-700)]">
                  <input
                    type="checkbox"
                    checked={onlyWithCompanions}
                    onChange={(e) => setOnlyWithCompanions(e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--color-jade-700)]"
                  />
                  Ưu tiên chuyến có bạn đi cùng
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--color-amber-100)] bg-[var(--color-amber-100)]/60 p-4 text-xs">
              <div className="flex items-center gap-2 font-display font-bold text-[var(--color-amber-600)]">
                <Coins className="h-4 w-4" />
                <span>Bạn đang có {user.coins} xu thưởng</span>
              </div>
              <p className="mt-1 leading-relaxed text-[var(--color-ink-700)]">
                Áp dụng giảm trực tiếp tới 20.000đ trên vé máy bay, tàu hỏa & xe khách đối tác.
              </p>
            </div>
          </aside>

          {/* Right Results Column */}
          <div className="space-y-8 lg:col-span-9">
            {/* 1. FLIGHTS, TRAINS & BUSES */}
            {filteredTickets.length > 0 && (
              <section className="space-y-3.5">
                <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Vé máy bay, tàu hỏa & xe khách đối tác ({filteredTickets.length})
                </h2>

                {filteredTickets.map((ticket) => {
                  const applyCoins = Boolean(useCoinsMap[ticket.id]);
                  const discount =
                    applyCoins && user.coins > 0
                      ? Math.min(user.coins, 20) * 1000
                      : 0;
                  const finalPrice = Math.max(0, ticket.price - discount);

                  return (
                    <article
                      key={ticket.id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                    >
                      <div className="grid items-center gap-5 md:grid-cols-12">
                        <div className="space-y-3 md:col-span-8">
                          <div className="flex flex-wrap items-center gap-3">
                            <PartnerLogo partnerId={ticket.partnerId} />
                            <div>
                              <p className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                                {ticket.partnerName} · {ticket.code}
                              </p>
                              <p className="text-xs text-[var(--color-ink-500)]">
                                {ticket.seatClass}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 rounded-xl bg-[#F8FAFB] px-4 py-3">
                            <div>
                              <p className="font-display text-lg font-extrabold tabular-nums text-[var(--color-ink-900)]">
                                {ticket.departureTime}
                              </p>
                              <p className="text-xs font-medium text-[var(--color-ink-700)]">
                                {ticket.from}
                              </p>
                            </div>
                            <div className="flex-1 text-center">
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-ink-500)]">
                                <Clock className="h-3 w-3" /> {ticket.duration}
                              </span>
                              <div className="my-1 flex items-center gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-sky-700)]" />
                                <span className="h-px flex-1 bg-[var(--color-sky-300)]" />
                                <ArrowRight className="h-3.5 w-3.5 text-[var(--color-sky-700)]" />
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-display text-lg font-extrabold tabular-nums text-[var(--color-ink-900)]">
                                {ticket.arrivalTime}
                              </p>
                              <p className="text-xs font-medium text-[var(--color-ink-700)]">
                                {ticket.to}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-100)] px-3 py-1 text-xs font-semibold text-[var(--color-jade-900)]">
                              <Users className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
                              {ticket.sharedTransferNote}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                openChatWith({
                                  id: `ticket-${ticket.id}`,
                                  partnerName: `Nhóm ${ticket.to}`,
                                  verified: true,
                                  avatar: './assets/avatars/avatar-2.png',
                                  tripTitle: `${ticket.partnerName} · ${ticket.from} → ${ticket.to}`,
                                  compatibility: 91,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-sky-300)] bg-[var(--color-sky-100)]/60 px-3 py-1 text-xs font-bold text-[var(--color-sky-800)] hover:bg-[var(--color-sky-100)]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              Chat ghép chuyến
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between border-t border-[var(--border-subtle)] pt-4 md:col-span-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
                          <div>
                            <div className="flex flex-wrap gap-1">
                              {ticket.amenities.map((am) => (
                                <span
                                  key={am}
                                  className="rounded-md bg-[var(--color-cream-100)] px-2 py-0.5 text-[11px] text-[var(--color-ink-700)]"
                                >
                                  {am}
                                </span>
                              ))}
                            </div>
                            {user.coins > 0 && (
                              <label className="mt-3 flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[var(--color-amber-600)]">
                                <input
                                  type="checkbox"
                                  checked={applyCoins}
                                  onChange={(e) =>
                                    setUseCoinsMap((prev) => ({
                                      ...prev,
                                      [ticket.id]: e.target.checked,
                                    }))
                                  }
                                  className="h-3.5 w-3.5 accent-[var(--color-amber-600)]"
                                />
                                Dùng {Math.min(user.coins, 20)} xu (-
                                {formatVND(Math.min(user.coins, 20) * 1000)})
                              </label>
                            )}
                          </div>

                          <div className="mt-4">
                            <p className="text-[11px] text-[var(--color-ink-500)]">
                              Giá vé trọn gói / khách
                            </p>
                            {discount > 0 && (
                              <p className="text-xs tabular-nums text-[var(--color-ink-500)] line-through">
                                {formatVND(ticket.price)}
                              </p>
                            )}
                            <p className="font-display text-2xl font-extrabold tabular-nums text-[#E12D2D]">
                              {formatVND(finalPrice)}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleBookTicket(ticket)}
                              className="mt-3 w-full rounded-xl bg-[var(--color-sky-700)] px-4 py-2.5 font-display text-xs font-bold text-white transition-colors hover:bg-[var(--color-sky-800)]"
                            >
                              Chọn vé & Giữ chỗ ngay
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {/* 2. TAXI & RIDE-SHARING */}
            {filteredTaxis.length > 0 && (
              <section className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                    Đối tác Taxi & Xe ghép sân bay / liên điểm ({filteredTaxis.length})
                  </h2>
                  <span className="rounded-full bg-[var(--color-sky-100)] px-3 py-1 text-xs font-bold text-[var(--color-sky-800)]">
                    Xanh SM · GrabCar · Mai Linh · Vinasun · beCar · Lado
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {filteredTaxis.map((taxi) => {
                    const isShared = taxiShareMap[taxi.id] ?? true;
                    const activePrice = isShared
                      ? taxi.perPersonPrice
                      : taxi.fullRidePrice;

                    return (
                      <article
                        key={taxi.id}
                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-shadow hover:shadow-md"
                      >
                        <div>
                          <div className="relative h-40 overflow-hidden bg-[#F8FAFB]">
                            <img
                              src={taxi.image}
                              alt={`${taxi.partnerName} — ${taxi.vehicleType}`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-jade-900)] shadow-xs">
                              {taxi.city}
                            </span>
                          </div>
                          <div className="p-5 pb-0">
                            <div className="flex items-center gap-3">
                              <PartnerLogo partnerId={taxi.partnerId} />
                              <div>
                                <h3 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                                  {taxi.partnerName}
                                </h3>
                                <p className="text-xs text-[var(--color-ink-500)]">
                                  {taxi.vehicleType}
                                </p>
                              </div>
                            </div>

                            <p className="mt-3 font-display text-sm font-bold text-[var(--color-ink-900)]">
                              {taxi.route}
                            </p>
                            <p className="mt-1 text-xs text-[var(--color-ink-700)]">
                              Thời gian: {taxi.duration} · Đang có{' '}
                              <strong>{taxi.companionsWaiting} bạn</strong> chờ ghép xe
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {taxi.features.map((f) => (
                                <span
                                  key={f}
                                  className="rounded-md bg-[var(--color-cream-100)] px-2 py-0.5 text-[11px] text-[var(--color-ink-700)]"
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="m-5 mb-5 mt-4 border-t border-[var(--border-subtle)] pt-3.5">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() =>
                                setTaxiShareMap((p) => ({
                                  ...p,
                                  [taxi.id]: true,
                                }))
                              }
                              className={`rounded-xl border px-2.5 py-1.5 font-semibold ${
                                isShared
                                  ? 'border-[var(--color-jade-700)] bg-[var(--color-jade-100)] text-[var(--color-jade-900)]'
                                  : 'border-[var(--border-subtle)] bg-white text-[var(--color-ink-700)]'
                              }`}
                            >
                              Đi ghép ({taxi.splitSeats} người)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setTaxiShareMap((p) => ({
                                  ...p,
                                  [taxi.id]: false,
                                }))
                              }
                              className={`rounded-xl border px-2.5 py-1.5 font-semibold ${
                                !isShared
                                  ? 'border-[var(--color-sky-700)] bg-[var(--color-sky-100)] text-[var(--color-sky-800)]'
                                  : 'border-[var(--border-subtle)] bg-white text-[var(--color-ink-700)]'
                              }`}
                            >
                              Thuê riêng cả xe
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div>
                              {isShared && (
                                <p className="text-[11px] tabular-nums text-[var(--color-ink-500)] line-through">
                                  Cả xe {formatVND(taxi.fullRidePrice)}
                                </p>
                              )}
                              <p className="font-display text-lg font-extrabold tabular-nums text-[#E12D2D]">
                                {formatVND(activePrice)}
                                <span className="text-[11px] font-medium text-[var(--color-ink-500)]">
                                  {isShared ? '/người' : '/chuyến'}
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleBookTaxi(taxi)}
                              className="btn-primary rounded-xl px-4 py-2 text-xs"
                            >
                              Đặt xe ngay
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 3. HOTELS, RESORTS & HOMESTAYS */}
            {filteredHotels.length > 0 && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                    Khách sạn, Resort & Homestay ở ghép -50% ({filteredHotels.length})
                  </h2>
                  <span className="rounded-full bg-[var(--color-sage-100)] px-3 py-1 text-xs font-bold text-[var(--color-sage-700)]">
                    Vinpearl · Mường Thanh · Silk Path · Flamingo · Homestay địa phương
                  </span>
                </div>

                {filteredHotels.map((hotel) => {
                  const isShared = roomShareMap[hotel.id] ?? true;
                  const activePrice = isShared
                    ? hotel.sharedPricePerNight
                    : hotel.fullRoomPricePerNight;

                  return (
                    <article
                      key={hotel.id}
                      className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-shadow hover:shadow-md"
                    >
                      <div className="grid md:grid-cols-12">
                        <div className="relative md:col-span-4">
                          <img
                            src={hotel.image}
                            alt={hotel.name}
                            className="h-52 w-full object-cover md:h-full"
                          />
                          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                            <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[var(--color-ink-900)]">
                              {hotel.stayType}
                            </span>
                            <span className="rounded-lg bg-[#E12D2D] px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                              Ở ghép -50%
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between p-5 md:col-span-5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-lg bg-[var(--color-sky-700)] px-2 py-0.5 font-display text-xs font-extrabold text-white">
                                {hotel.rating}
                              </span>
                              <span className="text-xs font-bold text-[var(--color-sky-800)]">
                                {hotel.ratingLabel}
                              </span>
                              <span className="text-xs text-[var(--color-ink-500)]">
                                · {hotel.reviewCount} đánh giá
                              </span>
                            </div>

                            <p className="mt-1.5 text-[11px] font-semibold text-[var(--color-jade-700)]">
                              Đối tác: {hotel.partnerName}
                            </p>
                            <h3 className="font-display mt-0.5 text-lg font-bold text-[var(--color-ink-900)]">
                              {hotel.name}
                            </h3>
                            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-ink-500)]">
                              <MapPin className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
                              {hotel.address}
                            </p>
                            <p className="mt-2 text-xs text-[var(--color-ink-700)]">
                              {hotel.roomType}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {hotel.amenities.map((am) => (
                                <span
                                  key={am}
                                  className="rounded-md bg-[var(--color-cream-100)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-700)]"
                                >
                                  {am}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-jade-700)]">
                              <Users className="h-4 w-4" />
                              Đang có {hotel.verifiedCompanionsLooking} thành viên đã xác thực muốn ghép phòng
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                openChatWith({
                                  id: `hotel-${hotel.id}`,
                                  partnerName: `Nhóm ở ghép ${hotel.destination}`,
                                  verified: true,
                                  avatar: './assets/avatars/avatar-1.png',
                                  tripTitle: hotel.name,
                                  compatibility: 93,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-jade-300)] bg-[var(--color-jade-100)]/70 px-3 py-1 text-xs font-bold text-[var(--color-jade-900)] hover:bg-[var(--color-jade-100)]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              Chat ghép phòng
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between border-t border-[var(--border-subtle)] bg-[#F8FAFB] p-5 md:col-span-3 md:border-l md:border-t-0">
                          <div className="space-y-2">
                            <span className="block text-[11px] font-bold uppercase text-[var(--color-ink-500)]">
                              Chọn hình thức đặt
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setRoomShareMap((prev) => ({
                                  ...prev,
                                  [hotel.id]: true,
                                }))
                              }
                              className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                                isShared
                                  ? 'border-[var(--color-jade-700)] bg-[var(--color-jade-100)] text-[var(--color-jade-900)]'
                                  : 'border-[var(--border-subtle)] bg-white text-[var(--color-ink-700)]'
                              }`}
                            >
                              Ở ghép đôi (-50% tiền phòng)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setRoomShareMap((prev) => ({
                                  ...prev,
                                  [hotel.id]: false,
                                }))
                              }
                              className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                                !isShared
                                  ? 'border-[var(--color-sky-700)] bg-[var(--color-sky-100)] text-[var(--color-sky-800)]'
                                  : 'border-[var(--border-subtle)] bg-white text-[var(--color-ink-700)]'
                              }`}
                            >
                              Đặt nguyên phòng riêng
                            </button>
                          </div>

                          <div className="mt-4">
                            {isShared && (
                              <p className="text-xs tabular-nums text-[var(--color-ink-500)] line-through">
                                {formatVND(hotel.fullRoomPricePerNight)}/đêm
                              </p>
                            )}
                            <p className="font-display text-xl font-extrabold tabular-nums text-[#E12D2D]">
                              {formatVND(activePrice)}
                              <span className="text-xs font-medium text-[var(--color-ink-500)]">
                                /đêm
                              </span>
                            </p>
                            <button
                              type="button"
                              onClick={() => handleBookHotel(hotel)}
                              className="btn-primary mt-3 w-full rounded-xl py-2.5 text-xs"
                            >
                              Đặt phòng ngay (2 đêm)
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {/* 4. RESTAURANTS & DINING */}
            {filteredDining.length > 0 && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                    Nhà hàng & Quán ăn đối tác ({filteredDining.length})
                  </h2>
                  <span className="rounded-full bg-[var(--color-amber-100)] px-3 py-1 text-xs font-bold text-[var(--color-amber-600)]">
                    Ưu đãi đặt bàn trước & set ăn ghép nhóm
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {filteredDining.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-shadow hover:shadow-md"
                    >
                      <div className="relative h-40">
                        <img
                          src={item.image}
                          alt={item.restaurantName}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-3 top-3 flex items-center gap-2">
                          <PartnerLogo partnerId={item.partnerId} size="sm" />
                          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[var(--color-ink-900)]">
                            {item.destination}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[var(--color-sky-800)]">
                              {item.cuisine}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-[var(--color-amber-600)]">
                              <Star className="h-3.5 w-3.5 fill-current" />
                              {item.rating} ({item.reviewCount})
                            </span>
                          </div>
                          <h3 className="font-display mt-1 text-base font-bold text-[var(--color-ink-900)]">
                            {item.restaurantName}
                          </h3>
                          <p className="mt-1 text-xs text-[var(--color-ink-500)]">
                            {item.address}
                          </p>
                          <p className="mt-2.5 rounded-xl bg-[var(--bg-canvas)] p-2.5 text-xs font-medium text-[var(--color-ink-900)]">
                            {item.comboTitle}
                          </p>
                          <p className="mt-2 text-xs text-[var(--color-jade-700)]">
                            • {item.soloFriendlyNote}
                          </p>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
                          <div>
                            <p className="text-[11px] tabular-nums text-[var(--color-ink-500)] line-through">
                              {formatVND(item.originalPrice)}
                            </p>
                            <p className="font-display text-lg font-extrabold tabular-nums text-[#E12D2D]">
                              {formatVND(item.soloMatePrice)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBookDining(item)}
                            className="btn-primary rounded-xl px-4 py-2 text-xs"
                          >
                            Đặt bàn & Voucher
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* 5. ATTRACTIONS, THEME PARKS & SHOWS */}
            {filteredAttractions.length > 0 && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                    Khu vui chơi, Cáp treo & Show thực cảnh ({filteredAttractions.length})
                  </h2>
                  <span className="rounded-full bg-[var(--color-jade-100)] px-3 py-1 text-xs font-bold text-[var(--color-jade-900)]">
                    Sun World · VinWonders · Ký Ức Hội An · Tinh Hoa Bắc Bộ
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {filteredAttractions.map((att) => (
                    <article
                      key={att.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-xs transition-shadow hover:shadow-md"
                    >
                      <div className="relative h-44">
                        <img
                          src={att.image}
                          alt={att.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-3 top-3 flex items-center gap-2">
                          <PartnerLogo partnerId={att.partnerId} size="sm" />
                          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[var(--color-ink-900)]">
                            {att.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[var(--color-sky-800)]">
                              {att.destination} · {att.openHours}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-[var(--color-amber-600)]">
                              <Star className="h-3.5 w-3.5 fill-current" />
                              {att.rating}
                            </span>
                          </div>
                          <h3 className="font-display mt-1 text-base font-bold text-[var(--color-ink-900)]">
                            {att.title}
                          </h3>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {att.highlights.map((hl) => (
                              <span
                                key={hl}
                                className="rounded-md bg-[var(--color-cream-100)] px-2 py-0.5 text-[11px] text-[var(--color-ink-700)]"
                              >
                                {hl}
                              </span>
                            ))}
                          </div>
                          <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-jade-700)]">
                            <Users className="h-3.5 w-3.5" />
                            {att.companionsGoing} thành viên SoloMate đang rủ đi chung tuần này
                          </p>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
                          <div>
                            <p className="text-[11px] tabular-nums text-[var(--color-ink-500)] line-through">
                              {formatVND(att.originalPrice)}
                            </p>
                            <p className="font-display text-lg font-extrabold tabular-nums text-[#E12D2D]">
                              {formatVND(att.soloMatePrice)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBookAttraction(att)}
                            className="rounded-xl bg-[var(--color-sky-700)] px-4 py-2 font-display text-xs font-bold text-white transition-colors hover:bg-[var(--color-sky-800)]"
                          >
                            Đặt vé QR ngay
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {totalResults === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-white p-12 text-center">
                <p className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Không có dịch vụ phù hợp với từ khóa “{searchText}”
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchText('');
                    setPartnerFilter('all');
                    setStayTypeFilter('all');
                    setOnlyWithCompanions(false);
                    setActiveTab('all');
                  }}
                  className="btn-secondary mt-4 text-xs"
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
