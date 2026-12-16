import { useState } from 'react';
import {
  Smartphone,
  CreditCard,
  CheckCircle2,
  Lock,
  LogOut,
  QrCode,
  ScanFace,
  RotateCcw,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { EkycMethod, ExpectationAnswers, TravelStyle } from '../types';
import {
  BUDGET_LABELS,
  CHAT_LABELS,
  PACE_LABELS,
  SCHEDULE_LABELS,
} from '../utils/compatibility';
import { VerifiedBadge } from '../components/Badges';
import {
  EkycVerificationModal,
  type EkycCompletionPayload,
} from '../components/EkycVerificationModal';

const TRAVEL_STYLES: TravelStyle[] = [
  'Trekking săn mây',
  'Phượt khám phá',
  'Nghỉ dưỡng biển',
  'Văn hoá và ẩm thực',
  'Chữa lành cuối tuần',
];

const AVATAR_OPTIONS = [
  './assets/avatars/avatar-1.png',
  './assets/avatars/avatar-2.png',
  './assets/avatars/avatar-3.png',
  './assets/avatars/avatar-4.png',
];

export function AuthPage() {
  const { user, loginOrRegister, updateProfile, updateExpectations, logout } =
    useAppState();

  const [mode, setMode] = useState<'register' | 'login' | 'forgot'>('register');
  const [username, setUsername] = useState(user.isLoggedIn ? user.username : '');
  const [phone, setPhone] = useState(user.isLoggedIn ? user.phone : '');
  const [email, setEmail] = useState(user.isLoggedIn ? user.email : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [ekycModalOpen, setEkycModalOpen] = useState(false);
  const [ekycInitialTab, setEkycInitialTab] =
    useState<EkycMethod>('vneid-demo');
  const [message, setMessage] = useState<string | null>(null);

  const otpVerified = user.phoneOtpVerified;
  const cccdVerified = user.cccdVerified;

  const handleSendOtp = () => {
    if (!phone.trim()) {
      setMessage('Vui lòng nhập số điện thoại chính chủ trước khi lấy mã OTP.');
      return;
    }
    setOtpSent(true);
    setMessage('Mã xác nhận OTP đã được gửi qua SMS tới số điện thoại của bạn.');
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim().length > 0) {
      updateProfile({ phoneOtpVerified: true });
      setMessage('Xác thực số điện thoại thành công!');
    } else {
      setMessage('Vui lòng nhập mã OTP.');
    }
  };

  const handleOpenEkyc = (method: EkycMethod) => {
    setEkycInitialTab(method);
    setEkycModalOpen(true);
  };

  const handleCompleteEkyc = (payload: EkycCompletionPayload) => {
    updateProfile({
      isLoggedIn: true,
      cccdVerified: true,
      phoneOtpVerified: true,
      ekycMethod: payload.method,
      ekycMaskedId: payload.maskedId || undefined,
      ekycVerifiedAt: payload.verifiedAt,
      ...(payload.syncProfile
        ? {
            username: payload.syncProfile.username,
            ...(payload.syncProfile.age ? { age: payload.syncProfile.age } : {}),
            ...(payload.syncProfile.gender
              ? { gender: payload.syncProfile.gender }
              : {}),
          }
        : {}),
    });
    if (payload.syncProfile) {
      setUsername(payload.syncProfile.username);
    }
    setMessage(
      payload.method === 'vneid-demo'
        ? 'Xác thực qua VNeID thành công! Hồ sơ của bạn đã được gắn nhãn “Đã xác thực”.'
        : 'Xác thực CCCD & khuôn mặt thành công! Hồ sơ của bạn đã được gắn nhãn “Đã xác thực”.',
    );
  };

  const handleResetEkyc = () => {
    updateProfile({
      cccdVerified: false,
      ekycMethod: undefined,
      ekycMaskedId: undefined,
      ekycVerifiedAt: undefined,
    });
    setMessage('Đã đặt lại trạng thái xác thực danh tính.');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage('Mật khẩu nhập lại chưa khớp.');
      return;
    }
    if (!agreeTerms) {
      setMessage('Bạn cần đồng ý Điều khoản sử dụng và Chính sách bảo mật.');
      return;
    }
    loginOrRegister({
      username,
      phone,
      email,
      phoneOtpVerified: otpVerified,
      cccdVerified,
    });
    setMessage('Đăng ký thành công! Bạn có thể bổ sung hồ sơ & bảng câu hỏi kỳ vọng bên cạnh.');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginOrRegister({
      username: username || phone || 'Thành viên SoloMate',
      phone,
      email,
      phoneOtpVerified: true,
      cccdVerified: cccdVerified || user.cccdVerified,
    });
    setMessage('Đăng nhập thành công!');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: 2-Layer Verification + Auth */}
        <div className="space-y-6 lg:col-span-6">
          {/* 2-Layer CCCD & VNeID Verification Module */}
          <div className="rounded-2xl border border-[var(--color-jade-300)] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[var(--color-jade-700)]" />
                <h2 className="font-display text-base font-bold text-[var(--color-ink-900)]">
                  Xác thực danh tính (VNeID / CCCD)
                </h2>
              </div>
              <VerifiedBadge verified={cccdVerified && otpVerified} />
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-700)]">
              Mỗi số điện thoại và căn cước công dân chỉ gắn với một tài khoản duy nhất. Bạn có thể liên kết nhanh qua cổng <strong>VNeID</strong> hoặc quét <strong>CCCD gắn chip &amp; khuôn mặt</strong>; thông tin cá nhân được bảo mật tuyệt đối, hồ sơ chỉ hiện nhãn “Đã xác thực”.
            </p>

            {cccdVerified && (
              <div className="mt-4 rounded-xl border border-[var(--color-jade-300)] bg-[var(--color-jade-100)]/60 p-3.5 text-xs text-[var(--color-jade-900)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    {user.ekycMethod === 'vneid-demo'
                      ? 'Đã liên kết qua VNeID (Định danh mức 2)'
                      : 'Đã đối chiếu CCCD gắn chip & Liveness'}
                  </span>
                  {user.ekycMaskedId && (
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--color-ink-900)]">
                      {user.ekycMaskedId}
                    </span>
                  )}
                </div>
                {user.ekycVerifiedAt && (
                  <p className="mt-1 text-[11px] text-[var(--color-ink-700)]">
                    Cập nhật lúc: {user.ekycVerifiedAt}
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleOpenEkyc('vneid-demo')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#B91C1C] px-4 py-2.5 font-display text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#991B1B]"
              >
                <QrCode className="h-4 w-4 shrink-0" />
                <span>Xác thực qua VNeID</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenEkyc('cccd-nfc-demo')}
                className="btn-primary px-4 py-2.5 text-xs"
              >
                <ScanFace className="h-4 w-4 shrink-0" />
                <span>Quét CCCD &amp; Khuôn mặt</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--color-ink-500)]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1">
                  <Smartphone className="h-3.5 w-3.5" /> SĐT OTP:{' '}
                  {otpVerified ? 'Đã xác thực' : 'Chưa xong'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5" /> Giấy tờ:{' '}
                  {cccdVerified ? 'Đã xác thực' : 'Chưa xác thực'}
                </span>
              </div>
              {cccdVerified && (
                <button
                  type="button"
                  onClick={handleResetEkyc}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--color-sky-800)] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" /> Xác thực lại
                </button>
              )}
            </div>
          </div>

          {message && (
            <div className="rounded-xl border border-[var(--color-jade-300)] bg-[var(--color-jade-100)] p-3 text-xs font-medium text-[var(--color-jade-900)]">
              {message}
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setMessage(null);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                    mode === 'register'
                      ? 'bg-[var(--color-jade-700)] text-white'
                      : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)]'
                  }`}
                >
                  Đăng ký
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setMessage(null);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                    mode === 'login'
                      ? 'bg-[var(--color-jade-700)] text-white'
                      : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)]'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setMessage(null);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                    mode === 'forgot'
                      ? 'bg-[var(--color-sky-700)] text-white'
                      : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)]'
                  }`}
                >
                  Quên mật khẩu
                </button>
              </div>
              {user.isLoggedIn && (
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-ink-500)] hover:text-[var(--color-sos-600)]"
                >
                  <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                </button>
              )}
            </div>

            {mode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4 text-sm">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Tên người dùng
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ví dụ: Minh Thư"
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Số điện thoại chính chủ (Xác thực OTP)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09xxxxxxxx"
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="btn-secondary shrink-0 px-3.5 py-2 text-xs"
                    >
                      Gửi OTP
                    </button>
                  </div>
                  {otpSent && !otpVerified && (
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Nhập mã OTP gồm 6 chữ số"
                        className="flex-1 rounded-xl border border-[var(--color-sky-300)] px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        className="btn-primary px-3.5 py-1.5 text-xs"
                      >
                        Xác nhận OTP
                      </button>
                    </div>
                  )}
                  {otpVerified && (
                    <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-sage-700)]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Đã xác thực SĐT chính chủ
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@gmail.com"
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Mật khẩu
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Nhập lại mật khẩu
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-ink-700)]">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-jade-700)]"
                  />
                  Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật của SoloMate
                </label>

                <button type="submit" className="btn-primary w-full text-sm">
                  Tạo tài khoản SoloMate
                </button>
              </form>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4 text-sm">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Số điện thoại hoặc Email
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                  />
                </div>
                <button type="submit" className="btn-primary w-full text-sm">
                  Đăng nhập
                </button>
              </form>
            )}

            {mode === 'forgot' && (
              <div className="mt-5 space-y-3 text-sm">
                <p className="text-xs text-[var(--color-ink-700)]">
                  Nhập số điện thoại đã đăng ký để nhận mã OTP đặt lại mật khẩu.
                </p>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Số điện thoại"
                  className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="btn-primary w-full text-sm"
                >
                  Gửi mã OTP khôi phục
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Post-registration Profile & Expectation Questionnaire */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink-900)]">
              Bổ sung hồ sơ & Bảng câu hỏi kỳ vọng
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-500)]">
              Thông tin này giúp hệ thống tính chính xác độ tương thích (%) giữa bạn và bạn đồng hành.
            </p>

            <div className="mt-5 space-y-4 text-sm">
              <div>
                <span className="mb-2 block text-xs font-semibold text-[var(--color-ink-700)]">
                  Chọn ảnh đại diện
                </span>
                <div className="flex flex-wrap gap-3">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => updateProfile({ avatar: av })}
                      className={`overflow-hidden rounded-full border-2 p-0.5 transition-transform ${
                        user.avatar === av
                          ? 'scale-105 border-[var(--color-jade-700)]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={av}
                        alt="Avatar mẫu"
                        className="h-14 w-14 rounded-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Tuổi
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={65}
                    value={user.age}
                    onChange={(e) => updateProfile({ age: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Giới tính
                  </label>
                  <select
                    value={user.gender}
                    onChange={(e) =>
                      updateProfile({ gender: e.target.value as 'Nam' | 'Nữ' })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                  >
                    <option value="Nữ">Nữ</option>
                    <option value="Nam">Nam</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                    Gu du lịch chính
                  </label>
                  <select
                    value={user.favoriteStyle}
                    onChange={(e) =>
                      updateProfile({
                        favoriteStyle: e.target.value as TravelStyle,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2"
                  >
                    {TRAVEL_STYLES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                <h3 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                  Bảng câu hỏi kỳ vọng
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Nhịp độ di chuyển
                    </label>
                    <select
                      value={user.expectations.pace}
                      onChange={(e) =>
                        updateExpectations({
                          ...user.expectations,
                          pace: e.target.value as ExpectationAnswers['pace'],
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                    >
                      {Object.entries(PACE_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Giờ giấc
                    </label>
                    <select
                      value={user.expectations.schedule}
                      onChange={(e) =>
                        updateExpectations({
                          ...user.expectations,
                          schedule: e.target
                            .value as ExpectationAnswers['schedule'],
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                    >
                      {Object.entries(SCHEDULE_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Mức chi tiêu mỗi ngày
                    </label>
                    <select
                      value={user.expectations.budget}
                      onChange={(e) =>
                        updateExpectations({
                          ...user.expectations,
                          budget: e.target.value as ExpectationAnswers['budget'],
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                    >
                      {Object.entries(BUDGET_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Mức độ trò chuyện
                    </label>
                    <select
                      value={user.expectations.chatLevel}
                      onChange={(e) =>
                        updateExpectations({
                          ...user.expectations,
                          chatLevel: e.target
                            .value as ExpectationAnswers['chatLevel'],
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                    >
                      {Object.entries(CHAT_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EkycVerificationModal
        open={ekycModalOpen}
        initialTab={ekycInitialTab}
        onClose={() => setEkycModalOpen(false)}
        onComplete={handleCompleteEkyc}
      />
    </div>
  );
}
