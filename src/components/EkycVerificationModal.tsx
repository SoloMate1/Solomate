import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Loader2,
  Lock,
  Nfc,
  QrCode,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import type { EkycMethod } from '../types';
import {
  buildMockQrMatrix,
  formatVerificationTime,
  maskCccdNumber,
} from '../utils/ekycDemo';

export interface EkycCompletionPayload {
  method: EkycMethod;
  maskedId: string;
  verifiedAt: string;
  syncProfile?: {
    username: string;
    age?: number;
    gender?: 'Nam' | 'Nữ';
  };
}

interface EkycVerificationModalProps {
  open: boolean;
  initialTab?: EkycMethod;
  onClose: () => void;
  onComplete: (payload: EkycCompletionPayload) => void;
}

type VneidStage = 'idle' | 'connecting' | 'authorizing' | 'done';
type CccdStep = 'document' | 'biometric' | 'done';

export function EkycVerificationModal({
  open,
  initialTab = 'vneid-demo',
  onClose,
  onComplete,
}: EkycVerificationModalProps) {
  const [activeTab, setActiveTab] = useState<EkycMethod>(initialTab);
  const [syncProfileInfo, setSyncProfileInfo] = useState(false);

  // VNeID state (strictly empty by default — never auto-filled)
  const [vneidStage, setVneidStage] = useState<VneidStage>('idle');
  const [vneidSecondsLeft, setVneidSecondsLeft] = useState(120);
  const [qrNonce, setQrNonce] = useState(1);
  const [vneidFullName, setVneidFullName] = useState('');
  const [vneidIdInput, setVneidIdInput] = useState('');

  // CCCD eKYC state (strictly empty by default — never auto-filled)
  const [cccdStep, setCccdStep] = useState<CccdStep>('document');
  const [cccdInput, setCccdInput] = useState('');
  const [cccdFullName, setCccdFullName] = useState('');
  const [cccdAgeInput, setCccdAgeInput] = useState('');
  const [cccdGender, setCccdGender] = useState<'' | 'Nam' | 'Nữ'>('');
  const [frontPreviewUrl, setFrontPreviewUrl] = useState<string | null>(null);
  const [backPreviewUrl, setBackPreviewUrl] = useState<string | null>(null);
  const [biometricPhase, setBiometricPhase] = useState<
    'ready' | 'nfc' | 'liveness' | 'matched'
  >('ready');
  const [verifiedAt, setVerifiedAt] = useState<string>(() =>
    formatVerificationTime(),
  );

  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!open) {
      clearAllTimers();
      return;
    }
    setActiveTab(initialTab);
    setVneidStage('idle');
    setVneidSecondsLeft(120);
    setCccdStep('document');
    setBiometricPhase('ready');
    setSyncProfileInfo(false);
  }, [open, initialTab]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || activeTab !== 'vneid-demo' || vneidStage === 'done') return;
    const interval = window.setInterval(() => {
      setVneidSecondsLeft((prev) => (prev > 1 ? prev - 1 : 120));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open, activeTab, vneidStage]);

  useEffect(() => {
    return () => {
      if (frontPreviewUrl) URL.revokeObjectURL(frontPreviewUrl);
    };
  }, [frontPreviewUrl]);

  useEffect(() => {
    return () => {
      if (backPreviewUrl) URL.revokeObjectURL(backPreviewUrl);
    };
  }, [backPreviewUrl]);

  const qrMatrix = useMemo(
    () => buildMockQrMatrix(`SM-VNEID-${vneidIdInput || 'SESSION'}-${qrNonce}`),
    [vneidIdInput, qrNonce],
  );

  if (!open) return null;

  const formattedCountdown = `${String(Math.floor(vneidSecondsLeft / 60)).padStart(
    2,
    '0',
  )}:${String(vneidSecondsLeft % 60).padStart(2, '0')}`;

  const handleConfirmVneid = () => {
    if (vneidStage !== 'idle') return;
    clearAllTimers();
    setVneidStage('connecting');

    const t1 = window.setTimeout(() => {
      setVneidStage('authorizing');
    }, 800);

    const t2 = window.setTimeout(() => {
      setVerifiedAt(formatVerificationTime());
      setVneidStage('done');
    }, 1850);

    timersRef.current.push(t1, t2);
  };

  const handleFileChange = (
    side: 'front' | 'back',
    file: File | undefined,
  ) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (side === 'front') {
      if (frontPreviewUrl) URL.revokeObjectURL(frontPreviewUrl);
      setFrontPreviewUrl(url);
    } else {
      if (backPreviewUrl) URL.revokeObjectURL(backPreviewUrl);
      setBackPreviewUrl(url);
    }
  };

  const handleRunBiometricScan = () => {
    if (biometricPhase !== 'ready') return;
    clearAllTimers();
    setBiometricPhase('nfc');

    const t1 = window.setTimeout(() => {
      setBiometricPhase('liveness');
    }, 850);

    const t2 = window.setTimeout(() => {
      setBiometricPhase('matched');
      setVerifiedAt(formatVerificationTime());
    }, 1900);

    const t3 = window.setTimeout(() => {
      setCccdStep('done');
    }, 2450);

    timersRef.current.push(t1, t2, t3);
  };

  const handleFinish = (method: EkycMethod) => {
    const rawId = method === 'vneid-demo' ? vneidIdInput : cccdInput;
    const enteredName =
      method === 'vneid-demo' ? vneidFullName.trim() : cccdFullName.trim();
    const parsedAge = Number(cccdAgeInput);

    onComplete({
      method,
      maskedId: maskCccdNumber(rawId),
      verifiedAt,
      syncProfile:
        syncProfileInfo && enteredName
          ? {
              username: enteredName,
              ...(method === 'cccd-nfc-demo' && parsedAge > 0
                ? { age: parsedAge }
                : {}),
              ...(method === 'cccd-nfc-demo' && cccdGender
                ? { gender: cccdGender }
                : {}),
            }
          : undefined,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xác thực CCCD và VNeID"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] bg-white px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-100)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-jade-900)]">
                <Lock className="h-3 w-3 text-[var(--color-jade-700)]" /> Bảo mật eKYC 2 lớp
              </span>
              <span className="text-[11px] font-medium text-[var(--color-ink-500)]">
                Thông tin được mã hóa, không hiển thị công khai
              </span>
            </div>
            <h2 className="font-display mt-1.5 text-lg font-extrabold text-[var(--color-ink-900)]">
              Xác thực danh tính — VNeID &amp; CCCD gắn chip
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng cửa sổ xác thực"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] bg-white p-1.5 text-[var(--color-ink-500)] transition-colors hover:bg-[var(--color-cream-100)] hover:text-[var(--color-ink-900)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Method Tabs */}
        <div className="border-b border-[var(--border-subtle)] bg-white/80 px-5 py-3 sm:px-6">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--color-cream-100)] p-1">
            <button
              type="button"
              onClick={() => {
                clearAllTimers();
                setActiveTab('vneid-demo');
                setVneidStage('idle');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all sm:text-sm ${
                activeTab === 'vneid-demo'
                  ? 'bg-[#B91C1C] text-white shadow-xs'
                  : 'text-[var(--color-ink-700)] hover:text-[var(--color-ink-900)]'
              }`}
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span>Liên kết VNeID</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearAllTimers();
                setActiveTab('cccd-nfc-demo');
                setCccdStep('document');
                setBiometricPhase('ready');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all sm:text-sm ${
                activeTab === 'cccd-nfc-demo'
                  ? 'bg-[var(--color-jade-700)] text-white shadow-xs'
                  : 'text-[var(--color-ink-700)] hover:text-[var(--color-ink-900)]'
              }`}
            >
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>Quét CCCD &amp; Khuôn mặt</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {activeTab === 'vneid-demo' && (
            <div className="space-y-4">
              {vneidStage !== 'done' ? (
                <div className="overflow-hidden rounded-2xl border border-[#FCA5A5]/60 bg-white shadow-xs">
                  {/* VNeID header */}
                  <div className="flex items-center justify-between bg-gradient-to-r from-[#991B1B] to-[#C83E3E] px-5 py-3.5 text-white">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDE68A] text-[#991B1B] shadow-xs">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-display text-sm font-extrabold tracking-tight">
                          VNeID · Định danh điện tử
                        </p>
                        <p className="text-[11px] text-white/85">
                          Quét mã QR hoặc nhập thông tin định danh từ ứng dụng VNeID
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-xs font-bold">
                      {formattedCountdown}
                    </span>
                  </div>

                  <div className="grid gap-5 p-5 sm:grid-cols-12 sm:items-center">
                    {/* QR Code */}
                    <div className="flex flex-col items-center sm:col-span-5">
                      <div className="relative rounded-2xl border-2 border-dashed border-[#FCA5A5] bg-[#FEF2F2] p-3.5">
                        <div
                          className="grid gap-0.5 rounded-xl bg-white p-2.5 shadow-inner"
                          style={{
                            gridTemplateColumns: `repeat(${qrMatrix.length}, minmax(0, 1fr))`,
                          }}
                          aria-label="Mã QR xác thực VNeID"
                        >
                          {qrMatrix.flatMap((row, rIdx) =>
                            row.map((filled, cIdx) => (
                              <span
                                key={`${rIdx}-${cIdx}`}
                                className={`h-3 w-3 rounded-[2px] ${
                                  filled ? 'bg-[#7F1D1D]' : 'bg-transparent'
                                }`}
                              />
                            )),
                          )}
                        </div>
                        {vneidStage !== 'idle' && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/90 p-3 text-center">
                            <Loader2 className="h-7 w-7 animate-spin text-[#B91C1C]" />
                            <p className="mt-2 text-xs font-bold text-[#991B1B]">
                              {vneidStage === 'connecting'
                                ? 'Đang kết nối phiên VNeID...'
                                : 'Đang đồng bộ kết quả định danh...'}
                            </p>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQrNonce((n) => n + 1);
                          setVneidSecondsLeft(120);
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-ink-500)] hover:text-[var(--color-ink-900)]"
                      >
                        <RefreshCw className="h-3 w-3" /> Làm mới mã QR
                      </button>
                    </div>

                    {/* User-entered VNeID info & Action */}
                    <div className="space-y-3 sm:col-span-7">
                      <div className="space-y-2.5">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                            Số định danh / CCCD
                          </label>
                          <input
                            type="text"
                            value={vneidIdInput}
                            onChange={(e) => setVneidIdInput(e.target.value)}
                            placeholder="Nhập số định danh / CCCD bất kỳ"
                            className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                            Họ và tên trên VNeID
                          </label>
                          <input
                            type="text"
                            value={vneidFullName}
                            onChange={(e) => setVneidFullName(e.target.value)}
                            placeholder="Nhập họ và tên"
                            className="w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <p className="text-[11px] leading-relaxed text-[var(--color-ink-500)]">
                        SoloMate chỉ nhận xác nhận danh tính hợp lệ; thông tin nhạy cảm luôn được ẩn khi hiển thị với thành viên khác.
                      </p>

                      <button
                        type="button"
                        disabled={vneidStage !== 'idle'}
                        onClick={handleConfirmVneid}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B91C1C] px-5 py-3 font-display text-xs font-bold text-white shadow-xs transition-all hover:bg-[#991B1B] disabled:opacity-65 sm:text-sm"
                      >
                        <Smartphone className="h-4 w-4" />
                        {vneidStage === 'idle'
                          ? 'Tôi đã xác nhận trên ứng dụng VNeID'
                          : 'Đang xác thực định danh...'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <VerifiedReceiptCard
                  methodLabel="VNeID · Định danh mức 2"
                  fullName={vneidFullName.trim()}
                  maskedId={maskCccdNumber(vneidIdInput)}
                  verifiedAt={verifiedAt}
                  syncProfileInfo={syncProfileInfo}
                  onToggleSync={setSyncProfileInfo}
                  onReplay={() => setVneidStage('idle')}
                  onConfirm={() => handleFinish('vneid-demo')}
                />
              )}
            </div>
          )}

          {activeTab === 'cccd-nfc-demo' && (
            <div className="space-y-4">
              {/* Stepper */}
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                {[
                  { id: 'document', label: '1. Ảnh & Số CCCD' },
                  { id: 'biometric', label: '2. NFC & Khuôn mặt' },
                  { id: 'done', label: '3. Hoàn tất eKYC' },
                ].map((s, idx) => {
                  const active =
                    cccdStep === s.id ||
                    (cccdStep === 'biometric' && idx === 0) ||
                    cccdStep === 'done';
                  return (
                    <div
                      key={s.id}
                      className={`rounded-xl border px-2 py-2 ${
                        active
                          ? 'border-[var(--color-jade-300)] bg-[var(--color-jade-100)] text-[var(--color-jade-900)]'
                          : 'border-[var(--border-subtle)] bg-white text-[var(--color-ink-500)]'
                      }`}
                    >
                      {s.label}
                    </div>
                  );
                })}
              </div>

              {cccdStep === 'document' && (
                <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                        Số Căn cước công dân
                      </label>
                      <input
                        type="text"
                        value={cccdInput}
                        onChange={(e) => setCccdInput(e.target.value)}
                        placeholder="Nhập số CCCD bất kỳ"
                        className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                        Họ và tên trên CCCD
                      </label>
                      <input
                        type="text"
                        value={cccdFullName}
                        onChange={(e) => setCccdFullName(e.target.value)}
                        placeholder="Nhập họ và tên"
                        className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                        Tuổi (tùy chọn)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={cccdAgeInput}
                        onChange={(e) => setCccdAgeInput(e.target.value)}
                        placeholder="Nhập tuổi"
                        className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                        Giới tính (tùy chọn)
                      </label>
                      <select
                        value={cccdGender}
                        onChange={(e) =>
                          setCccdGender(
                            e.target.value as '' | 'Nam' | 'Nữ',
                          )
                        }
                        className="w-full rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm"
                      >
                        <option value="">Chọn giới tính</option>
                        <option value="Nữ">Nữ</option>
                        <option value="Nam">Nam</option>
                      </select>
                    </div>
                  </div>

                  {/* Front & Back Card Uploads (no pre-filled fake card) */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--color-cream-50)] p-3 text-center transition-colors hover:border-[var(--color-jade-500)]">
                      {frontPreviewUrl ? (
                        <img
                          src={frontPreviewUrl}
                          alt="Ảnh mặt trước CCCD"
                          className="h-full w-full rounded-xl object-cover"
                        />
                      ) : (
                        <>
                          <Upload className="h-5 w-5 text-[var(--color-sky-700)]" />
                          <span className="text-xs font-bold text-[var(--color-ink-900)]">
                            Tải ảnh mặt trước CCCD
                          </span>
                          <span className="text-[11px] text-[var(--color-ink-500)]">
                            Tùy chọn · Bấm để chọn ảnh
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileChange('front', e.target.files?.[0])
                        }
                      />
                    </label>

                    <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--color-cream-50)] p-3 text-center transition-colors hover:border-[var(--color-jade-500)]">
                      {backPreviewUrl ? (
                        <img
                          src={backPreviewUrl}
                          alt="Ảnh mặt sau CCCD"
                          className="h-full w-full rounded-xl object-cover"
                        />
                      ) : (
                        <>
                          <Nfc className="h-5 w-5 text-[var(--color-amber-600)]" />
                          <span className="text-xs font-bold text-[var(--color-ink-900)]">
                            Tải ảnh mặt sau CCCD
                          </span>
                          <span className="text-[11px] text-[var(--color-ink-500)]">
                            Tùy chọn · Bấm để chọn ảnh
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileChange('back', e.target.files?.[0])
                        }
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBiometricPhase('ready');
                      setCccdStep('biometric');
                    }}
                    className="btn-primary w-full text-sm"
                  >
                    Tiếp tục sang bước quét NFC &amp; Khuôn mặt →
                  </button>
                </div>
              )}

              {cccdStep === 'biometric' && (
                <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 text-center">
                  <div className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-dashed border-[var(--color-jade-500)] bg-[var(--color-jade-100)]/45 p-4 transition-all">
                    {biometricPhase === 'ready' && (
                      <>
                        <ScanFace className="h-14 w-14 text-[var(--color-jade-700)]" />
                        <span className="mt-2 text-xs font-bold text-[var(--color-jade-900)]">
                          Sẵn sàng quét khuôn mặt
                        </span>
                      </>
                    )}
                    {biometricPhase === 'nfc' && (
                      <>
                        <Nfc className="h-14 w-14 animate-pulse text-[var(--color-sky-700)]" />
                        <span className="mt-2 text-xs font-bold text-[var(--color-sky-800)]">
                          Đang đọc chip NFC CCCD...
                        </span>
                      </>
                    )}
                    {biometricPhase === 'liveness' && (
                      <>
                        <Loader2 className="h-12 w-12 animate-spin text-[var(--color-jade-700)]" />
                        <span className="mt-2 text-xs font-bold text-[var(--color-jade-900)]">
                          Kiểm tra Liveness &amp; đối chiếu ảnh...
                        </span>
                      </>
                    )}
                    {biometricPhase === 'matched' && (
                      <>
                        <CheckCircle2 className="h-14 w-14 text-[var(--color-sage-700)]" />
                        <span className="mt-2 text-xs font-bold text-[var(--color-sage-700)]">
                          Khớp khuôn mặt 99.4%
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mx-auto max-w-md space-y-1">
                    <h3 className="font-display text-sm font-bold text-[var(--color-ink-900)]">
                      Đối chiếu sinh trắc học
                    </h3>
                    <p className="text-xs text-[var(--color-ink-500)]">
                      Giữ thẻ CCCD gần đầu đọc NFC và nhìn thẳng vào khung để xác thực khuôn mặt sống (Liveness Check).
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        clearAllTimers();
                        setCccdStep('document');
                      }}
                      className="btn-secondary px-4 py-2 text-xs"
                    >
                      ← Quay lại
                    </button>
                    <button
                      type="button"
                      disabled={biometricPhase !== 'ready'}
                      onClick={handleRunBiometricScan}
                      className="btn-primary px-5 py-2 text-xs disabled:opacity-60"
                    >
                      <ScanFace className="h-4 w-4" />
                      {biometricPhase === 'ready'
                        ? 'Bắt đầu quét NFC & khuôn mặt'
                        : 'Đang đối chiếu dữ liệu...'}
                    </button>
                  </div>
                </div>
              )}

              {cccdStep === 'done' && (
                <VerifiedReceiptCard
                  methodLabel="CCCD gắn chip & Liveness"
                  fullName={cccdFullName.trim()}
                  age={cccdAgeInput ? Number(cccdAgeInput) : undefined}
                  gender={cccdGender || undefined}
                  maskedId={maskCccdNumber(cccdInput)}
                  verifiedAt={verifiedAt}
                  syncProfileInfo={syncProfileInfo}
                  onToggleSync={setSyncProfileInfo}
                  onReplay={() => {
                    setCccdStep('document');
                    setBiometricPhase('ready');
                  }}
                  onConfirm={() => handleFinish('cccd-nfc-demo')}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function VerifiedReceiptCard({
  methodLabel,
  fullName,
  age,
  gender,
  maskedId,
  verifiedAt,
  syncProfileInfo,
  onToggleSync,
  onReplay,
  onConfirm,
}: {
  methodLabel: string;
  fullName: string;
  age?: number;
  gender?: 'Nam' | 'Nữ';
  maskedId: string;
  verifiedAt: string;
  syncProfileInfo: boolean;
  onToggleSync: (next: boolean) => void;
  onReplay: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-[var(--color-jade-300)] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-jade-100)] text-[var(--color-jade-700)]">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-extrabold text-[var(--color-ink-900)]">
              Xác thực danh tính thành công!
            </h3>
            <p className="text-xs text-[var(--color-ink-500)]">{methodLabel}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-jade-100)] px-3 py-1 text-xs font-bold text-[var(--color-jade-900)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
          Đã xác thực
        </span>
      </div>

      <div className="grid gap-2.5 rounded-xl bg-[var(--color-cream-50)] p-4 text-xs sm:grid-cols-2">
        <div>
          <span className="text-[var(--color-ink-500)]">Họ tên đã nhập:</span>
          <p className="font-bold text-[var(--color-ink-900)]">
            {fullName || 'Chưa cung cấp'}
          </p>
        </div>
        <div>
          <span className="text-[var(--color-ink-500)]">Số CCCD / Định danh:</span>
          <p className="font-mono font-bold text-[var(--color-ink-900)]">
            {maskedId || 'Chưa cung cấp'}
          </p>
        </div>
        {(age || gender) && (
          <div>
            <span className="text-[var(--color-ink-500)]">Độ tuổi / Giới tính:</span>
            <p className="font-bold text-[var(--color-ink-900)]">
              {[age ? `${age} tuổi` : null, gender].filter(Boolean).join(' · ')}
            </p>
          </div>
        )}
        <div>
          <span className="text-[var(--color-ink-500)]">Thời gian xác thực:</span>
          <p className="font-bold text-[var(--color-ink-900)]">{verifiedAt}</p>
        </div>
      </div>

      {fullName && (
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2.5 text-xs text-[var(--color-ink-700)]">
          <input
            type="checkbox"
            checked={syncProfileInfo}
            onChange={(e) => onToggleSync(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-jade-700)]"
          />
          <span>
            Đồng bộ thông tin vừa nhập ({fullName}) vào hồ sơ SoloMate
          </span>
        </label>
      )}

      <div className="flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          onClick={onReplay}
          className="btn-secondary px-4 py-2 text-xs"
        >
          Thực hiện lại
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="btn-primary px-5 py-2.5 text-xs sm:text-sm"
        >
          <ShieldCheck className="h-4 w-4" />
          Hoàn tất &amp; Gắn nhãn Đã xác thực
        </button>
      </div>
    </div>
  );
}
