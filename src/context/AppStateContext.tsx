import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_MATCH_CARDS } from '../data/companions';
import { INITIAL_REVIEWS } from '../data/reviews';
import type {
  BookingItem,
  ChatThread,
  ExpectationAnswers,
  MatchCardItem,
  ScheduleSlot,
  UserProfile,
  UserReview,
} from '../types';

interface AppStateContextValue {
  user: UserProfile;
  matchCards: MatchCardItem[];
  connectedIds: string[];
  scheduleSlots: ScheduleSlot[];
  reviews: UserReview[];
  bookings: BookingItem[];
  bookingsDrawerOpen: boolean;
  setBookingsDrawerOpen: (open: boolean) => void;
  chatThreads: ChatThread[];
  activeChatId: string;
  setActiveChatId: (id: string) => void;
  chatDrawerOpen: boolean;
  setChatDrawerOpen: (open: boolean) => void;
  openChatWith: (target: {
    id: string;
    partnerName: string;
    partnerAge?: number;
    partnerGender?: 'Nam' | 'Nữ';
    verified?: boolean;
    avatar?: string;
    tripTitle: string;
    compatibility?: number;
  }) => void;
  sendChatMessage: (threadId: string, text: string) => void;
  sosLogs: string[];
  loginOrRegister: (data: {
    username: string;
    phone: string;
    email: string;
    cccdVerified: boolean;
    phoneOtpVerified: boolean;
  }) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  updateExpectations: (answers: ExpectationAnswers) => void;
  logout: () => void;
  toggleConnect: (matchId: string) => { ok: boolean; message: string };
  addMatchCard: (
    card: Omit<
      MatchCardItem,
      'id' | 'avatar' | 'verified' | 'authorName' | 'age' | 'gender' | 'expectations'
    >,
  ) => void;
  toggleScheduleMode: (slotId: string) => void;
  addScheduleSlot: (slot: Omit<ScheduleSlot, 'id'>) => void;
  removeScheduleSlot: (slotId: string) => void;
  activatePremium: (days: number, useCoins: number) => void;
  saveEmergencyContact: (contact: UserProfile['emergencyContact']) => void;
  triggerSos: (options?: {
    gpsLabel?: string;
    accuracyMeters?: number;
    rescueFacility?: {
      name: string;
      distance: string;
      phone: string;
    };
  }) => void;
  sendSafeArrival: () => void;
  addReview: (
    review: Omit<
      UserReview,
      | 'id'
      | 'authorName'
      | 'authorAge'
      | 'authorCity'
      | 'verified'
      | 'coinsEarned'
      | 'status'
      | 'createdAt'
    >,
  ) => number;
  addBooking: (
    item: Omit<BookingItem, 'id' | 'bookingCode' | 'createdAt' | 'status'>,
    coinsUsed?: number,
  ) => BookingItem;
  cancelBooking: (id: string) => void;
}

const DEFAULT_USER: UserProfile = {
  isLoggedIn: false,
  username: 'Minh Thư',
  phone: '0912345678',
  email: 'minhthu.travel@gmail.com',
  cccdVerified: false,
  phoneOtpVerified: false,
  age: 23,
  gender: 'Nữ',
  avatar: './assets/avatars/avatar-1.png',
  favoriteStyle: 'Chữa lành cuối tuần',
  expectations: {
    pace: 'vua-phai',
    schedule: 'nghi-trua',
    budget: 'vua-phai',
    chatLevel: 'vua',
  },
  coins: 20,
  premiumActive: false,
  premiumDays: 3,
  emergencyContact: {
    name: 'Nguyễn Văn Hùng',
    relation: 'Bố ruột',
    phone: '0987654321',
  },
};

const DEFAULT_SLOTS: ScheduleSlot[] = [
  {
    id: 'slot-1',
    hour: '07:30 – 11:30',
    title: 'Di chuyển & tham quan điểm chính cùng nhóm',
    mode: 'shared',
    note: 'Đi chung · Chia đều vé & xe trung chuyển',
  },
  {
    id: 'slot-2',
    hour: '11:30 – 14:00',
    title: 'Ăn trưa & nghỉ ngơi nạp năng lượng',
    mode: 'shared',
    note: 'Quán địa phương theo ngân sách đã thống nhất',
  },
  {
    id: 'slot-3',
    hour: '14:00 – 16:30',
    title: 'Đọc sách / Cà phê yên tĩnh cá nhân',
    mode: 'private',
    note: 'Thành viên khác chỉ thấy trạng thái “đang bận”',
  },
  {
    id: 'slot-4',
    hour: '17:00 – 20:30',
    title: 'Ngắm hoàng hôn & ăn tối tổng kết ngày',
    mode: 'shared',
    note: 'Đi chung · Cập nhật xác nhận an toàn',
  },
];

const DEFAULT_CHAT_THREADS: ChatThread[] = [
  {
    id: 'match-1',
    partnerName: 'Ngọc Mai',
    partnerAge: 22,
    partnerGender: 'Nữ',
    verified: true,
    avatar: './assets/avatars/avatar-1.png',
    tripTitle: 'Đà Lạt — Dạo rừng thông & cafe sách',
    compatibility: 92,
    unread: 1,
    messages: [
      {
        id: 'msg-1',
        sender: 'partner',
        text: 'Chào bạn! Mình đang tìm 1-2 bạn cùng đi Đà Lạt cuối tuần, ở ghép phòng đôi tại Thông Reo Villa giảm 50% tiền phòng nhé.',
        time: '09:15',
      },
      {
        id: 'msg-2',
        sender: 'partner',
        text: 'Buổi chiều từ 14h đến 16h30 mình đặt khung giờ riêng tư đọc sách, tối mình ăn lẩu gà lá é chung nha.',
        time: '09:16',
      },
    ],
  },
  {
    id: 'match-2',
    partnerName: 'Quốc Bảo',
    partnerAge: 25,
    partnerGender: 'Nam',
    verified: true,
    avatar: './assets/avatars/avatar-2.png',
    tripTitle: 'Hà Giang 3N2Đ — Cung đường đá núi',
    compatibility: 89,
    unread: 1,
    messages: [
      {
        id: 'msg-3',
        sender: 'partner',
        text: 'Nhóm mình hiện có 4 người đã xác thực CCCD, xuất phát xe Sao Việt tối thứ 6 từ Mỹ Đình. Bạn có muốn ghép cùng không?',
        time: 'Hôm qua',
      },
    ],
  },
  {
    id: 'tour-ta-xua',
    partnerName: 'Nhóm Trekking Tà Xùa',
    partnerAge: 23,
    partnerGender: 'Nữ',
    verified: true,
    avatar: './assets/avatars/avatar-3.png',
    tripTitle: 'Tà Xùa 2N1Đ — Săn mây Sơn La',
    compatibility: 94,
    unread: 0,
    messages: [
      {
        id: 'msg-4',
        sender: 'partner',
        text: 'Chào mừng bạn đến nhóm Tà Xùa! Mọi người đã thống nhất chia đều tiền xe trung chuyển và ghép phòng đôi tại Mây Ngàn Homestay.',
        time: 'Hôm qua',
      },
    ],
  },
];

const STORAGE_KEY = 'solomate_state_v3';

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) return parsed.user;
      }
    } catch {
      // fallback
    }
    return DEFAULT_USER;
  });

  const [matchCards, setMatchCards] = useState<MatchCardItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.matchCards)) return parsed.matchCards;
      }
    } catch {
      // fallback
    }
    return INITIAL_MATCH_CARDS;
  });

  const [connectedIds, setConnectedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.connectedIds)) return parsed.connectedIds;
      }
    } catch {
      // fallback
    }
    return [];
  });

  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.scheduleSlots)) return parsed.scheduleSlots;
      }
    } catch {
      // fallback
    }
    return DEFAULT_SLOTS;
  });

  const [reviews, setReviews] = useState<UserReview[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.reviews)) return parsed.reviews;
      }
    } catch {
      // fallback
    }
    return INITIAL_REVIEWS;
  });

  const [bookings, setBookings] = useState<BookingItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.bookings)) return parsed.bookings;
      }
    } catch {
      // fallback
    }
    return [];
  });

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.chatThreads)) return parsed.chatThreads;
      }
    } catch {
      // fallback
    }
    return DEFAULT_CHAT_THREADS;
  });

  const [activeChatId, setActiveChatId] = useState<string>(
    DEFAULT_CHAT_THREADS[0].id,
  );
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [bookingsDrawerOpen, setBookingsDrawerOpen] = useState(false);
  const [sosLogs, setSosLogs] = useState<string[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          matchCards,
          connectedIds,
          scheduleSlots,
          reviews,
          bookings,
          chatThreads,
        }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    user,
    matchCards,
    connectedIds,
    scheduleSlots,
    reviews,
    bookings,
    chatThreads,
  ]);

  const loginOrRegister: AppStateContextValue['loginOrRegister'] = (data) => {
    setUser((prev) => ({
      ...prev,
      isLoggedIn: true,
      username: data.username.trim() || prev.username,
      phone: data.phone.trim() || prev.phone,
      email: data.email.trim() || prev.email,
      cccdVerified: data.cccdVerified,
      phoneOtpVerified: data.phoneOtpVerified,
    }));
  };

  const updateProfile = (partial: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...partial }));
  };

  const updateExpectations = (answers: ExpectationAnswers) => {
    setUser((prev) => ({ ...prev, expectations: answers }));
  };

  const logout = () => {
    setUser((prev) => ({ ...prev, isLoggedIn: false }));
  };

  const toggleConnect = (matchId: string) => {
    const isFullyVerified =
      user.isLoggedIn && user.cccdVerified && user.phoneOtpVerified;
    if (!isFullyVerified) {
      return {
        ok: false,
        message:
          'Vui lòng hoàn tất xác thực số điện thoại và giấy tờ tùy thân để gửi lời mời kết nối tới thành viên.',
      };
    }

    if (connectedIds.includes(matchId)) {
      setConnectedIds((prev) => prev.filter((id) => id !== matchId));
      return { ok: true, message: 'Đã thu hồi lời mời kết nối.' };
    }
    setConnectedIds((prev) => [...prev, matchId]);
    return {
      ok: true,
      message:
        'Đã gửi lời mời kết nối! Bạn có thể bấm “Nhắn tin” để trao đổi lịch trình ngay.',
    };
  };

  const addMatchCard: AppStateContextValue['addMatchCard'] = (card) => {
    const newItem: MatchCardItem = {
      ...card,
      id: `match-${Date.now()}`,
      authorName: user.username,
      age: user.age,
      gender: user.gender,
      verified: user.cccdVerified && user.phoneOtpVerified,
      avatar: user.avatar,
      expectations: user.expectations,
    };
    setMatchCards((prev) => [newItem, ...prev]);
  };

  const openChatWith: AppStateContextValue['openChatWith'] = (target) => {
    setChatThreads((prev) => {
      const exists = prev.find((t) => t.id === target.id);
      if (exists) {
        return prev.map((t) =>
          t.id === target.id ? { ...t, unread: 0 } : t,
        );
      }
      const created: ChatThread = {
        id: target.id,
        partnerName: target.partnerName,
        partnerAge: target.partnerAge ?? 24,
        partnerGender: target.partnerGender ?? 'Nữ',
        verified: target.verified ?? true,
        avatar: target.avatar ?? './assets/avatars/avatar-1.png',
        tripTitle: target.tripTitle,
        compatibility: target.compatibility ?? 90,
        unread: 0,
        messages: [
          {
            id: `msg-init-${Date.now()}`,
            sender: 'partner',
            text: `Xin chào! Mình là ${target.partnerName}, cùng trao đổi thêm về lịch trình “${target.tripTitle}” nhé.`,
            time: 'Vừa xong',
          },
        ],
      };
      return [created, ...prev];
    });
    setActiveChatId(target.id);
    setChatDrawerOpen(true);
  };

  const sendChatMessage = (threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: 0,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'me',
                  text: clean,
                  time: now,
                },
              ],
            }
          : t,
      ),
    );

    // Friendly automatic partner confirmation reply
    setTimeout(() => {
      setChatThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          const replyTime = new Date().toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          });
          return {
            ...t,
            messages: [
              ...t.messages,
              {
                id: `msg-reply-${Date.now()}`,
                sender: 'partner',
                text: `Ok bạn nhé! Mình đã nắm thông tin cho chuyến “${t.tripTitle}”. Khi chốt lịch trình chung và khung giờ riêng tư xong mình nhắn thêm nhé.`,
                time: replyTime,
              },
            ],
          };
        }),
      );
    }, 550);
  };

  const toggleScheduleMode = (slotId: string) => {
    setScheduleSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? {
              ...s,
              mode: s.mode === 'shared' ? 'private' : 'shared',
              note:
                s.mode === 'shared'
                  ? 'Thành viên khác chỉ thấy trạng thái “đang bận”'
                  : 'Đi chung · Hiển thị công khai với nhóm',
            }
          : s,
      ),
    );
  };

  const addScheduleSlot = (slot: Omit<ScheduleSlot, 'id'>) => {
    setScheduleSlots((prev) => [...prev, { ...slot, id: `slot-${Date.now()}` }]);
  };

  const removeScheduleSlot = (slotId: string) => {
    setScheduleSlots((prev) => prev.filter((s) => s.id !== slotId));
  };

  const activatePremium = (days: number, useCoins: number) => {
    const base = days * 50000;
    const discount = useCoins * 1000;
    const finalTotal = Math.max(0, base - discount);
    setUser((prev) => ({
      ...prev,
      premiumActive: true,
      premiumDays: days,
      coins: Math.max(0, prev.coins - useCoins),
    }));
    setBookings((prev) => [
      {
        id: `bk-prem-${Date.now()}`,
        bookingCode: `SM-SOS${Math.floor(100 + Math.random() * 900)}`,
        category: 'Chuyến đi ghép',
        title: `Gói Bảo hiểm SOS Premium (${days} ngày)`,
        subtitle:
          'Đội hỗ trợ chuyên sâu SoloMate 24/7, kết nối cứu hộ gần nhất & định vị GPS SOS',
        partnerName: 'SoloMate Protection',
        dateLabel: `Hiệu lực ${days} ngày`,
        totalPrice: finalTotal,
        discountApplied: discount,
        status: 'Đã xác nhận',
        createdAt: new Date().toLocaleDateString('vi-VN'),
      },
      ...prev,
    ]);
  };

  const saveEmergencyContact = (contact: UserProfile['emergencyContact']) => {
    setUser((prev) => ({ ...prev, emergencyContact: contact }));
  };

  const triggerSos: AppStateContextValue['triggerSos'] = (options) => {
    const now = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const gpsSummary = options?.gpsLabel
      ? `tọa độ GPS thiết bị (${options.gpsLabel}${
          options.accuracyMeters ? `, sai số ±${options.accuracyMeters}m` : ''
        })`
      : 'vị trí GPS hiện tại của thiết bị';
    const rescueSummary = options?.rescueFacility
      ? ` Đồng thời chủ động kết nối tới cơ sở cứu hộ gần nhất: ${options.rescueFacility.name} (cách ${options.rescueFacility.distance} · ${options.rescueFacility.phone}).`
      : ' Đồng thời chủ động rà soát và kết nối cơ sở cứu hộ gần nhất quanh vị trí phát tín hiệu.';

    setSosLogs((prev) => [
      `[${now}] Đã gửi tín hiệu SOS kèm ${gpsSummary}. Đội ngũ hỗ trợ chuyên sâu SoloMate 24/7 đang chủ động liên hệ ${user.emergencyContact.name} (${user.emergencyContact.relation} · ${user.emergencyContact.phone}).${rescueSummary}`,
      ...prev,
    ]);
  };

  const sendSafeArrival = () => {
    const now = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setSosLogs((prev) => [
      `[${now}] Đã gửi thông báo “Tôi đã đến nơi an toàn” tới ${user.emergencyContact.name}.`,
      ...prev,
    ]);
  };

  const addReview: AppStateContextValue['addReview'] = (input) => {
    const earned = input.image ? 15 : 10;
    const newRev: UserReview = {
      ...input,
      id: `rev-${Date.now()}`,
      authorName: user.username,
      authorAge: user.age,
      authorCity: 'Hà Nội',
      verified: user.cccdVerified && user.phoneOtpVerified,
      coinsEarned: earned,
      status: 'Đã duyệt',
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };
    setReviews((prev) => [newRev, ...prev]);
    setUser((prev) => ({ ...prev, coins: prev.coins + earned }));
    return earned;
  };

  const addBooking: AppStateContextValue['addBooking'] = (item, coinsUsed = 0) => {
    const booking: BookingItem = {
      ...item,
      id: `bk-${Date.now()}`,
      bookingCode: `SM-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'Đã xác nhận',
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };
    setBookings((prev) => [booking, ...prev]);
    if (coinsUsed > 0) {
      setUser((prev) => ({
        ...prev,
        coins: Math.max(0, prev.coins - coinsUsed),
      }));
    }
    return booking;
  };

  const cancelBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <AppStateContext.Provider
      value={{
        user,
        matchCards,
        connectedIds,
        scheduleSlots,
        reviews,
        bookings,
        bookingsDrawerOpen,
        setBookingsDrawerOpen,
        chatThreads,
        activeChatId,
        setActiveChatId,
        chatDrawerOpen,
        setChatDrawerOpen,
        openChatWith,
        sendChatMessage,
        sosLogs,
        loginOrRegister,
        updateProfile,
        updateExpectations,
        logout,
        toggleConnect,
        addMatchCard,
        toggleScheduleMode,
        addScheduleSlot,
        removeScheduleSlot,
        activatePremium,
        saveEmergencyContact,
        triggerSos,
        sendSafeArrival,
        addReview,
        addBooking,
        cancelBooking,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
