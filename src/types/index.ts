export type TravelStyle =
  | 'Trekking săn mây'
  | 'Phượt khám phá'
  | 'Nghỉ dưỡng biển'
  | 'Văn hoá và ẩm thực'
  | 'Chữa lành cuối tuần';

export type Region = 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';

export type PacePreference = 'thong-tha' | 'vua-phai' | 'day-hoat-dong';
export type SchedulePreference = 'nghi-trua' | 'linh-hoat';
export type BudgetPreference = 'tiet-kiem' | 'vua-phai' | 'thoai-mai';
export type ChatPreference = 'it' | 'vua' | 'nhieu';

export interface ExpectationAnswers {
  pace: PacePreference;
  schedule: SchedulePreference;
  budget: BudgetPreference;
  chatLevel: ChatPreference;
}

export interface TourMember {
  id: string;
  name: string;
  age: number;
  gender: 'Nam' | 'Nữ';
  verified: boolean;
  role: string;
  avatar: string;
  compatibility: number;
}

export interface TourDayPlan {
  day: number;
  title: string;
  activities: string[];
}

export interface FeaturedTour {
  slug: string;
  style: TravelStyle;
  tagline: string;
  title: string;
  duration: string;
  destination: string;
  joinedCount: number;
  neededCount: number;
  ageRange: string;
  estimatedCost: number;
  soloRoomCost: number;
  ratingScore: number;
  reviewCount: number;
  image: string;
  includedCosts: string[];
  excludedCosts: string[];
  dailySchedule: TourDayPlan[];
  members: TourMember[];
}

export interface MatchCardItem {
  id: string;
  authorName: string;
  age: number;
  gender: 'Nam' | 'Nữ';
  verified: boolean;
  avatar: string;
  destination: string;
  activityTitle: string;
  style: TravelStyle;
  dateLabel: string;
  dateISO: string;
  joinedCount: number;
  neededCount: number;
  estimatedCost: number;
  splitNote: string;
  companionType: 'Toàn bộ chuyến đi' | 'Một phần hành trình';
  expectations: ExpectationAnswers;
  bio: string;
}

export interface HeritageItinerary {
  id: string;
  region: Region;
  title: string;
  location: string;
  shortDesc: string;
  tag: 'Di sản - Văn hoá';
  scheduleNote: string;
  ticketNote: string;
  estimatedDuration: string;
  image: string;
  highlights: string[];
}

export interface ScheduleSlot {
  id: string;
  hour: string;
  title: string;
  mode: 'shared' | 'private';
  note?: string;
}

export interface SafetyPlace {
  id: string;
  name: string;
  type: 'Công an' | 'Bệnh viện' | 'Trạm y tế';
  distance: string;
  address: string;
  phone: string;
  xPercent: number;
  yPercent: number;
}

export interface UserReview {
  id: string;
  authorName: string;
  authorAge: number;
  authorCity: string;
  verified: boolean;
  tripName: string;
  tourStars: number;
  serviceStars: number;
  companionStars: number;
  comment: string;
  behaviorTags: string[];
  image?: string;
  coinsEarned: number;
  status: 'Đã duyệt' | 'Đang kiểm duyệt';
  createdAt: string;
}

export type PartnerBadgeId =
  | 'vietnam-airlines'
  | 'vietjet'
  | 'bamboo'
  | 'vietravel-air'
  | 'dsvn'
  | 'laman-express'
  | 'futa'
  | 'sao-viet'
  | 'thanh-buoi'
  | 'xanh-sm'
  | 'grab'
  | 'mai-linh'
  | 'vinasun'
  | 'be-car'
  | 'lado-taxi'
  | 'vinpearl'
  | 'muong-thanh'
  | 'flamingo'
  | 'silk-path'
  | 'fusion'
  | 'madame-lan'
  | 'huong-lien'
  | 'nhu-ngoc'
  | 'ba-buoi'
  | 'cong-caphe'
  | 'sun-world'
  | 'vinwonders'
  | 'ky-uc-hoi-an'
  | 'tinh-hoa-bac-bo';

export type PartnerCategory =
  | 'Hàng không'
  | 'Tàu hỏa & Xe khách'
  | 'Taxi & Xe ghép'
  | 'Khách sạn & Resort'
  | 'Homestay'
  | 'Nhà hàng & Ẩm thực'
  | 'Khu vui chơi & Show';

export interface TravelPartnerInfo {
  id: PartnerBadgeId;
  name: string;
  category: PartnerCategory;
  perk: string;
}

export type TransportKind = 'flight' | 'train' | 'bus';

export interface PartnerOffer {
  id: string;
  kind: TransportKind;
  partnerId: PartnerBadgeId;
  partnerName: string;
  code: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  seatClass: string;
  price: number;
  companionsOnRoute: number;
  sharedTransferNote: string;
  amenities: string[];
}

export interface TaxiOffer {
  id: string;
  partnerId: PartnerBadgeId;
  partnerName: string;
  vehicleType: string;
  route: string;
  city: string;
  duration: string;
  image: string;
  fullRidePrice: number;
  splitSeats: number;
  perPersonPrice: number;
  companionsWaiting: number;
  features: string[];
}

export interface HotelStay {
  id: string;
  stayType: 'Homestay' | 'Khách sạn' | 'Resort';
  partnerName: string;
  name: string;
  destination: string;
  address: string;
  image: string;
  rating: number;
  ratingLabel: string;
  reviewCount: number;
  fullRoomPricePerNight: number;
  sharedPricePerNight: number;
  verifiedCompanionsLooking: number;
  amenities: string[];
  roomType: string;
}

export interface DiningOffer {
  id: string;
  partnerId: PartnerBadgeId;
  partnerName: string;
  restaurantName: string;
  destination: string;
  cuisine: string;
  address: string;
  image: string;
  rating: number;
  reviewCount: number;
  originalPrice: number;
  soloMatePrice: number;
  comboTitle: string;
  soloFriendlyNote: string;
  tags: string[];
}

export interface AttractionOffer {
  id: string;
  partnerId: PartnerBadgeId;
  partnerName: string;
  title: string;
  destination: string;
  category: 'Công viên giải trí' | 'Cáp treo & Thắng cảnh' | 'Show thực cảnh' | 'Làng nghề & Trải nghiệm';
  image: string;
  rating: number;
  reviewCount: number;
  originalPrice: number;
  soloMatePrice: number;
  openHours: string;
  companionsGoing: number;
  highlights: string[];
}

export interface BookingItem {
  id: string;
  bookingCode: string;
  category:
    | 'Chuyến đi ghép'
    | 'Vé máy bay'
    | 'Vé tàu hỏa'
    | 'Vé xe khách'
    | 'Taxi ghép chuyến'
    | 'Khách sạn & Homestay'
    | 'Nhà hàng & Ẩm thực'
    | 'Vé khu vui chơi';
  title: string;
  subtitle: string;
  partnerName: string;
  dateLabel: string;
  totalPrice: number;
  discountApplied: number;
  sharedRoomSaved?: number;
  status: 'Đã giữ chỗ' | 'Đã xác nhận';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner';
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  partnerName: string;
  partnerAge: number;
  partnerGender: 'Nam' | 'Nữ';
  verified: boolean;
  avatar: string;
  tripTitle: string;
  compatibility: number;
  unread: number;
  messages: ChatMessage[];
}

export type EkycMethod = 'vneid-demo' | 'cccd-nfc-demo';

export interface UserProfile {
  isLoggedIn: boolean;
  username: string;
  phone: string;
  email: string;
  cccdVerified: boolean;
  phoneOtpVerified: boolean;
  ekycMethod?: EkycMethod;
  ekycMaskedId?: string;
  ekycVerifiedAt?: string;
  age: number;
  gender: 'Nam' | 'Nữ';
  avatar: string;
  favoriteStyle: TravelStyle;
  expectations: ExpectationAnswers;
  coins: number;
  premiumActive: boolean;
  premiumDays: number;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
}
