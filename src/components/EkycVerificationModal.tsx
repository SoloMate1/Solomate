import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Fingerprint,
  Loader2,
  Nfc,
  QrCode,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { EkycMethod } from '../types';
import {
  DEMO_IDENTITY_PRESETS,
  type DemoIdentityPreset,
  buildMockQrMatrix,
  formatVerificationTime,
  isValidDemoCccd,
  maskCccdNumber,
} from '../utils/ekycDemo';

export interface EkycCompletionPayload {
  method: EkycMethod;
  maskedId: string;
  verifiedAt: string;
  syncProfile?: {
    username: string;
    age: number;
    gender: 'Nam' | 'Nữ';
  };
}

interface EkycVerificationModalProps {
  open: boolean;
  initialTab?: EkycMethod;
  currentUsername: string;
  onClose: () => void;
  onComplete: (payload: EkycCompletionPayload) => void;
}

type VneidStage = 'idle' | 'connecting' | 'authorizing' | 'done';
type CccdStep = 'document' | 'biometric' | 'done';

export function EkycVerificationModal({
  open,
  initialTab = 'vneid-demo',
  currentUsername,
  onClose,
  onComplete,
}: EkycVerificationModalProps) {
  const [activeTab, setActiveTab] = useState<EkycMethod>(initialTab);
  const [preset, setPreset] = useState<DemoIdentityPreset>(
    DEMO_IDENTITY_PRESETS[0],
  );
  const [syncProfileInfo, setSyncProfileInfo] = useState(false);

  // VNeID simulated state
  const [vneidStage, setVneidStage] = useState<VneidStage>('idle');
  const [vneidSecondsLeft, setVneidSecondsLeft] = useState(120);
  const [qrNonce, setQrNonce] = useState(1);

  // CCCD simulated state
  const [cccdStep, setCccdStep] = useState<CccdStep>('document');
  const [cccdInput, setCccdInput] = useState(DEMO_IDENTITY_PRESETS[0].demoCccd);
  const [frontPreviewUrl, setFrontPreviewUrl] = useState<string | null>(null);
  const [backPreviewUrl, setBackPreviewUrl] = useState<string | null>(null);
  const [useSampleCard, setUseSampleCard] = useState(true);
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
    () => buildMockQrMatrix(`SM-VNEID-${preset.id}-${qrNonce}`),
    [preset.id, qrNonce],
  );

  if (!open) return null;

  const formattedCountdown = `${String(Math.floor(vneidSecondsLeft / 60)).padStart(
    2,
    '0',
  )}:${String(vneidSecondsLeft % 60).padStart(2, '0')}`;

  const handleSelectPreset = (item: DemoIdentityPreset) => {
    setPreset(item);
    setCccdInput(item.demoCccd);
  };

  const handleSimulateVneid = () => {
    if (vneidStage !== 'idle') return;
    clearAllTimers();
    setVneidStage('connecting');

    const t1 = window.setTimeout(() => {
      setVneidStage('authorizing');
    }, 750);

    const t2 = window.setTimeout(() => {
      setVerifiedAt(formatVerificationTime());
      setVneidStage('done');
    }, 1750);

    timersRef.current.push(t1, t2);
  };

  const handleFileChange = (
    side: 'front' | 'back',
    file: File | undefined,
  ) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUseSampleCard(false);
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
    const rawId =
      method === 'vneid-demo' ? preset.demoCccd : cccdInput || preset.demoCccd;
    onComplete({
      method,
      maskedId: maskCccdNumber(rawId),
      verifiedAt,
      syncProfile: syncProfileInfo
        ? {
            username: preset.fullName,
            age: preset.age,
            gender: preset.gender,
          }
        : undefined,
    });
    onClose();
  };

  const canProceedDocument =
    isValidDemoCccd(cccdInput) &&
    (useSampleCard || Boolean(frontPreviewUrl && backPreviewUrl));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mô phỏng xác thực CCCD và VNeID"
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
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-amber-100)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-amber-600)]">
                <Sparkles className="h-3 w-3" /> Trải nghiệm mô phỏng (Demo)
              </span>
              <span className="text-[11px] font-medium text-[var(--color-ink-500)]">
                Chỉ chạy cục bộ trên trình duyệt
              </span>
            </div>
            <h2 className="font-display mt-1.5 text-lg font-extrabold text-[var(--color-ink-900)]">
              Xác thực danh tính eKYC — VNeID &amp; CCCD gắn chip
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
              <span>Liên kết VNeID (Demo)</span>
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
          {/* Preset picker */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-3">
            <span className="text-xs font-semibold text-[var(--color-ink-700)]">
              Hồ sơ mẫu để thử nghiệm nhanh:
            </span>
            <div className="flex flex-wrap gap-2">
              {DEMO_IDENTITY_PRESETS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPreset(item)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    preset.id === item.id
                      ? 'bg-[var(--color-jade-700)] text-white'
                      : 'bg-[var(--color-cream-100)] text-[var(--color-ink-700)] hover:bg-[var(--color-cream-200)]'
                  }`}
                >
                  {item.fullName} ({item.age}t)
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'vneid-demo' && (
            <div className="space-y-4">
              {vneidStage !== 'done' ? (
                <div className="overflow-hidden rounded-2xl border border-[#FCA5A5]/60 bg-white shadow-xs">
                  {/* VNeID-inspired banner */}
                  <div className="flex items-center justify-between bg-gradient-to-r from-[#991B1B] to-[#C83E3E] px-5 py-3.5 text-white">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDE68A] text-[#991B1B] shadow-xs">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-display text-sm font-extrabold tracking-tight">
                          VNeID · Định danh điện tử (Mô phỏng)
                        </p>
                        <p className="text-[11px] text-white/85">
                          Chia sẻ thông tin định danh mức 2 với SoloMate
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-xs font-bold">
                      {formattedCountdown}
                    </span>
                  </div>

                  <div className="grid gap-5 p-5 sm:grid-cols-12 sm:items-center">
                    {/* Mock QR Code */}
                    <div className="flex flex-col items-center sm:col-span-5">
                      <div className="relative rounded-2xl border-2 border-dashed border-[#FCA5A5] bg-[#FEF2F2] p-3.5">
                        <div
                          className="grid gap-0.5 rounded-xl bg-white p-2.5 shadow-inner"
                          style={{
                            gridTemplateColumns: `repeat(${qrMatrix.length}, minmax(0, 1fr))`,
                          }}
                          aria-label="Mã QR mô phỏng VNeID"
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
                                ? 'Đang mở kết nối VNeID...'
                                : 'Đang xác nhận chia sẻ dữ liệu...'}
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
                        <RefreshCw className="h-3 w-3" /> Làm mới mã QR mẫu
                      </button>
                    </div>

                    {/* Scopes & Action */}
                    <div className="space-y-3 sm:col-span-7">
                      <div className="rounded-xl bg-[var(--color-cream-50)] p-3.5 text-xs text-[var(--color-ink-700)]">
                        <p className="font-bold text-[var(--color-ink-900)]">
                          Dữ liệu chia sẻ mô phỏng:
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
                            <span>
                              Họ tên &amp; Độ tuổi:{' '}
                              <strong>
                                {preset.fullName} ({preset.age} tuổi)
                              </strong>
                            </span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
                            <span>
                              Số CCCD (ẩn 1 phần):{' '}
                              <strong className="font-mono">
                                {maskCccdNumber(preset.demoCccd)}
                              </strong>
                            </span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-jade-700)]" />
                            <span>
                              Trạng thái: <strong>{preset.levelLabel}</strong>
                            </span>
                          </li>
                        </ul>
                      </div>

                      <p className="text-[11px] leading-relaxed text-[var(--color-ink-500)]">
                        Lưu ý: Đây là màn hình mô phỏng trải nghiệm UI/UX. Không yêu cầu mật khẩu VNeID và không gửi dữ liệu ra máy chủ ngoài.
                      </p>

                      <button
                        type="button"
                        disabled={vneidStage !== 'idle'}
                        onClick={handleSimulateVneid}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#B91C1C] px-5 py-3 font-display text-xs font-bold text-white shadow-xs transition-all hover:bg-[#991B1B] disabled:opacity-65 sm:text-sm"
                      >
                        <Smartphone className="h-4 w-4" />
                        {vneidStage === 'idle'
                          ? 'Giả lập xác nhận trên app VNeID'
                          : 'Đang xác thực định danh...'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <VerifiedReceiptCard
                  methodLabel="VNeID Định danh mức 2 (Mô phỏng)"
                  preset={preset}
                  maskedId={maskCccdNumber(preset.demoCccd)}
                  verifiedAt={verifiedAt}
                  currentUsername={currentUsername}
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
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--color-ink-700)]">
                      Số CCCD (9 hoặc 12 số — dùng số mẫu bên dưới để thử)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={cccdInput}
                        onChange={(e) => setCccdInput(e.target.value)}
                        placeholder="Ví dụ: 079303001289"
                        className="min-w-[200px] flex-1 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 font-mono text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setCccdInput(preset.demoCccd);
                          setUseSampleCard(true);
                        }}
                        className="rounded-xl border border-[var(--color-jade-300)] bg-[var(--color-jade-100)] px-3 py-2 text-xs font-bold text-[var(--color-jade-900)] hover:bg-[var(--color-jade-300)]/40"
                      >
                        Dùng thẻ CCCD mẫu
                      </button>
                    </div>
                  </div>

                  {/* Mock / Uploaded Front & Back */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--color-cream-50)] p-3">
                      <div className="mb-2 flex items-center justify-between text-xs font-bold text-[var(--color-ink-900)]">
                        <span>Mặt trước CCCD</span>
                        <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--color-sky-700)] hover:underline">
                          <Upload className="h-3 w-3" /> Chọn ảnh
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileChange('front', e.target.files?.[0])
                            }
                          />
                        </label>
                      </div>
                      {frontPreviewUrl && !useSampleCard ? (
                        <img
                          src={frontPreviewUrl}
                          alt="Ảnh mặt trước CCCD tải lên cục bộ"
                          className="h-32 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-32 flex-col justify-between rounded-xl border border-[#B3D4BB] bg-gradient-to-br from-[#EDF7F3] via-white to-[#E6F2FA] p-3 text-[10px] text-[var(--color-ink-900)]">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#991B1B]">
                              CĂN CƯỚC CÔNG DÂN (MẪU)
                            </span>
                            <span className="rounded bg-[var(--color-jade-700)] px-1.5 py-0.5 text-[9px] font-bold text-white">
                              DEMO
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sky-100)] text-[var(--color-sky-800)]">
                              <ScanFace className="h-5 w-5" />
                            </div>
                            <div className="space-y-0.5">
                              <p className="font-mono text-[11px] font-bold">
                                {maskCccdNumber(cccdInput || preset.demoCccd)}
                              </p>
                              <p className="font-bold">{preset.fullName}</p>
                              <p className="text-[var(--color-ink-500)]">
                                {preset.birthDate} · {preset.gender}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--color-cream-50)] p-3">
                      <div className="mb-2 flex items-center justify-between text-xs font-bold text-[var(--color-ink-900)]">
                        <span>Mặt sau &amp; Chip NFC</span>
                        <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[var(--color-sky-700)] hover:underline">
                          <Upload className="h-3 w-3" /> Chọn ảnh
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
                      {backPreviewUrl && !useSampleCard ? (
                        <img
                          src={backPreviewUrl}
                          alt="Ảnh mặt sau CCCD tải lên cục bộ"
                          className="h-32 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-32 flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#F8FAFB] to-[#EEF2F6] p-3 text-[10px] text-[var(--color-ink-700)]">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">
                              Ngày cấp: {preset.issueDate}
                            </span>
                            <Nfc className="h-4 w-4 text-[var(--color-amber-600)]" />
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-12 items-center justify-center rounded-md border border-[var(--color-amber-600)]/40 bg-[var(--color-amber-100)] text-[var(--color-amber-600)]">
                              <Fingerprint className="h-5 w-5" />
                            </div>
                            <div className="flex-1 space-y-1 font-mono text-[9px] text-[var(--color-ink-500)]">
                              <p className="truncate">
                                IDVNM{preset.demoCccd.slice(0, 6)}&lt;&lt;DEMO
                              </p>
                              <p className="truncate">
                                SOLOMATE&lt;&lt;EKYC&lt;&lt;SANDBOX
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canProceedDocument}
                    onClick={() => {
                      setBiometricPhase('ready');
                      setCccdStep('biometric');
                    }}
                    className="btn-primary w-full text-sm disabled:opacity-50"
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
                      Đối chiếu sinh trắc học (Mô phỏng)
                    </h3>
                    <p className="text-xs text-[var(--color-ink-500)]">
                      Hệ thống không bật camera thật; bấm nút bên dưới để mô phỏng quy trình đọc chip NFC + kiểm tra khuôn mặt sống (Liveness Check).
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
                        : 'Đang xử lý mô phỏng...'}
                    </button>
                  </div>
                </div>
              )}

              {cccdStep === 'done' && (
                <VerifiedReceiptCard
                  methodLabel="CCCD gắn chip & Liveness (Mô phỏng)"
                  preset={preset}
                  maskedId={maskCccdNumber(cccdInput || preset.demoCccd)}
                  verifiedAt={verifiedAt}
                  currentUsername={currentUsername}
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
  preset,
  maskedId,
  verifiedAt,
  currentUsername,
  syncProfileInfo,
  onToggleSync,
  onReplay,
  onConfirm,
}: {
  methodLabel: string;
  preset: DemoIdentityPreset;
  maskedId: string;
  verifiedAt: string;
  currentUsername: string;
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
          <span className="text-[var(--color-ink-500)]">Họ tên đối chiếu (mẫu):</span>
          <p className="font-bold text-[var(--color-ink-900)]">{preset.fullName}</p>
        </div>
        <div>
          <span className="text-[var(--color-ink-500)]">Số CCCD đã che:</span>
          <p className="font-mono font-bold text-[var(--color-ink-900)]">{maskedId}</p>
        </div>
        <div>
          <span className="text-[var(--color-ink-500)]">Độ tuổi / Giới tính:</span>
          <p className="font-bold text-[var(--color-ink-900)]">
            {preset.age} tuổi · {preset.gender}
          </p>
        </div>
        <div>
          <span className="text-[var(--color-ink-500)]">Thời gian xác thực:</span>
          <p className="font-bold text-[var(--color-ink-900)]">{verifiedAt}</p>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-2.5 text-xs text-[var(--color-ink-700)]">
        <input
          type="checkbox"
          checked={syncProfileInfo}
          onChange={(e) => onToggleSync(e.target.checked)}
          className="h-4 w-4 accent-[var(--color-jade-700)]"
        />
        <span>
          Cập nhật tên hiển thị thành <strong>{preset.fullName}</strong> (thay cho{' '}
          {currentUsername}) và tuổi/giới tính theo hồ sơ mẫu
        </span>
      </label>

      <div className="flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          onClick={onReplay}
          className="btn-secondary px-4 py-2 text-xs"
        >
          Thử lại bước này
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
