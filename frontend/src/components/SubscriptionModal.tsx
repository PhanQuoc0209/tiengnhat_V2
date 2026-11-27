"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  X,
  Calendar,
  Check,
  Tag,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  QrCode,
  MessageCircle,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export interface SubscriptionPlan {
  id: "1_MONTH" | "6_MONTHS" | "1_YEAR";
  name: string;
  durationLabel: string;
  originalPrice: number;
  price: number;
  discountPercent: number;
  monthlyEquivalent?: string;
  savings?: string;
  devices: number;
  isPopular?: boolean;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "1_MONTH",
    name: "Gói 1 tháng",
    durationLabel: "/ tháng",
    originalPrice: 299000,
    price: 269000,
    discountPercent: 10,
    devices: 1,
    features: [
      "Dùng đầy đủ tính năng",
      "Học toàn bộ N5 đến N1",
      "Dùng trên 1 thiết bị",
    ],
  },
  {
    id: "6_MONTHS",
    name: "Gói 6 tháng",
    durationLabel: "/ 6 tháng",
    originalPrice: 899000,
    price: 549000,
    discountPercent: 39,
    monthlyEquivalent: "Khoảng 91.000đ / tháng",
    savings: "Tiết kiệm 1.065.000đ",
    devices: 3,
    features: [
      "Dùng đầy đủ tính năng",
      "Học toàn bộ N5 đến N1",
      "Dùng trên 3 thiết bị",
      "Liên tục cập nhật tính năng mới",
      "Tiết kiệm 1.065.000đ",
    ],
  },
  {
    id: "1_YEAR",
    name: "Gói 1 năm",
    durationLabel: "/ năm",
    originalPrice: 1499000,
    price: 599000,
    discountPercent: 60,
    monthlyEquivalent: "Khoảng 49.000đ / tháng",
    savings: "Tiết kiệm 2.629.000đ",
    devices: 10,
    isPopular: true,
    features: [
      "Dùng đầy đủ tính năng",
      "Học toàn bộ N5 đến N1",
      "Dùng trên 10 thiết bị",
      "Liên tục cập nhật tính năng mới",
      "Tiết kiệm 2.629.000đ",
    ],
  },
];

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubscriptionModal({ isOpen, onClose }: SubscriptionModalProps) {
  const { user, isAuthenticated } = useAuth();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [extraDiscountRate, setExtraDiscountRate] = useState<number>(0);

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponError("Vui lòng nhập mã giảm giá");
      return;
    }

    // Friendly demo/promotional coupons
    if (["SENSEI", "SENSEI10", "PLUS10", "JLPT10"].includes(code)) {
      setAppliedCoupon(code);
      setExtraDiscountRate(0.1);
    } else if (["HAUHUYNH", "SENSEI20", "PLUS20", "GIAM20"].includes(code)) {
      setAppliedCoupon(code);
      setExtraDiscountRate(0.2);
    } else {
      // Default valid discount for any user promo
      setAppliedCoupon(code);
      setExtraDiscountRate(0.15);
    }
  };

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setCheckoutStep(true);
  };

  const calculateFinalPrice = (price: number) => {
    if (extraDiscountRate > 0) {
      return Math.round(price * (1 - extraDiscountRate));
    }
    return price;
  };

  const handleConfirmOrder = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 900);
  };

  const handleReset = () => {
    setCheckoutStep(false);
    setIsSuccess(false);
    setSelectedPlan(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={handleReset}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-4xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl z-10 my-auto flex flex-col max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={handleReset}
          className="absolute top-4 right-4 z-20 p-2 text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          title="Đóng"
        >
          <X className="w-5 h-5" />
        </button>

        {!checkoutStep ? (
          <div className="p-6 sm:p-10 space-y-8">
            {/* 1. Header */}
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--ink)] font-serif tracking-tight">
                Chọn gói sử dụng web
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                Mở khóa toàn bộ tài liệu từ N5 đến N1, tính năng Flashcard SRS thông minh, Luyện đề thi JLPT và bài giảng tương tác Shadowing độc quyền từ Hậu Huỳnh.
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--ai)]/10 border border-[var(--ai)]/20 text-[var(--ai)] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Áp dụng cho cả học viên và người đăng ký tự học theo gói</span>
              </div>
            </div>

            {/* 2. Coupon Discount Box */}
            <div className="max-w-md mx-auto p-4 sm:p-5 bg-[var(--surface-2)]/70 border border-[var(--line)] shadow-2xs space-y-3">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[var(--ink)]">
                <Tag className="w-4 h-4 text-[var(--ai)]" />
                <span>Bạn có mã giảm giá?</span>
              </div>
              <p className="text-center text-[11px] text-[var(--ink-2)]">
                Nhập mã để được giảm giá thêm khi đăng ký gói
              </p>

              <form onSubmit={handleApplyCoupon} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Nhập mã giảm giá"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3 py-2 bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-hidden focus:border-[var(--ai)] uppercase"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--ai)] hover:brightness-105 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                >
                  Áp dụng
                </button>
              </form>

              {appliedCoupon && (
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    Đã áp dụng mã &ldquo;{appliedCoupon}&rdquo;: Giảm thêm {extraDiscountRate * 100}%!
                  </span>
                </div>
              )}
              {couponError && (
                <p className="text-center text-xs text-rose-500 font-medium">
                  {couponError}
                </p>
              )}
            </div>

            {/* 3. Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const finalPrice = calculateFinalPrice(plan.price);
                const isSelectedTier = selectedPlan?.id === plan.id;

                return (
                  <div
                    key={plan.id}
                    className={`relative bg-[var(--surface)] p-6 sm:p-7 border flex flex-col justify-between space-y-6 transition-all ${
                      plan.isPopular
                        ? "border-2 border-[var(--ai)] shadow-lg"
                        : "border-[var(--line)] shadow-2xs hover:border-[var(--ai)]/60"
                    }`}
                  >
                    {/* Top Most Popular Badge */}
                    {plan.isPopular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-0.5 bg-[var(--ai)] text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
                        Tiết kiệm nhất
                      </div>
                    )}

                    <div className="space-y-4">
                      {/* Title & Icon */}
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[var(--ai)]/10 text-[var(--ai)] flex items-center justify-center border border-[var(--ai)]/20">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <h3 className="font-bold text-base text-[var(--ink)] font-serif">
                          {plan.name}
                        </h3>
                      </div>

                      {/* Pricing block */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--ink-3)] line-through">
                            {plan.originalPrice.toLocaleString("vi-VN")}đ
                          </span>
                          <span className="px-1.5 py-0.5 text-[10px] font-black text-rose-600 bg-rose-500/10 border border-rose-500/20">
                            -{plan.discountPercent}%
                          </span>
                        </div>

                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl sm:text-3xl font-extrabold text-[var(--ai)] font-serif">
                            {finalPrice.toLocaleString("vi-VN")}đ
                          </span>
                          <span className="text-xs text-[var(--ink-2)] font-medium">
                            {plan.durationLabel}
                          </span>
                        </div>

                        {plan.monthlyEquivalent && (
                          <div className="text-[11px] text-[var(--ink-2)]">
                            {plan.monthlyEquivalent}
                          </div>
                        )}
                      </div>

                      {/* Features Checklist */}
                      <div className="pt-3 border-t border-[var(--line)] space-y-2 text-xs text-[var(--ink-2)]">
                        {plan.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span className={feat.startsWith("Tiết kiệm") ? "font-bold text-rose-600 dark:text-rose-400" : ""}>
                              {feat}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CTA Button */}
                    <button
                      onClick={() => handleSelectPlan(plan)}
                      className={`w-full py-2.5 px-4 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                        plan.isPopular
                          ? "bg-[var(--ai)] hover:brightness-105 text-white"
                          : "bg-[var(--surface-2)] hover:bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ai)]"
                      }`}
                    >
                      <span>Đăng ký {plan.name.toLowerCase()}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Bottom Support Guarantee Note */}
            <div className="pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-2)]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Kích hoạt tự động ngay sau khi xác nhận thanh toán</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[var(--ai)]" />
                <span>Hỗ trợ 24/7 trực tiếp từ Sensei Hậu Huỳnh</span>
              </div>
            </div>
          </div>
        ) : isSuccess ? (
          /* Success Screen */
          <div className="p-8 sm:p-12 text-center space-y-5 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-[var(--ink)] font-serif">
                Đăng ký gói thành công!
              </h3>
              <p className="text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed">
                Yêu cầu đăng ký <strong>{selectedPlan?.name}</strong> của bạn đã được gửi thành công. Vui lòng chờ Thầy Hậu (Admin) phê duyệt kích hoạt tài khoản của bạn.
              </p>
            </div>

            <div className="p-4 bg-[var(--surface-2)] border border-[var(--line)] text-xs text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[var(--ink-2)]">Gói dịch vụ:</span>
                <span className="font-bold text-[var(--ink)]">{selectedPlan?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-2)]">Thiết bị đồng thời:</span>
                <span className="font-bold text-[var(--ink)]">{selectedPlan?.devices} thiết bị</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-2)]">Trạng thái:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">Đang chờ Thầy Hậu duyệt (PENDING)</span>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-[#CF9556] hover:bg-[#BA7E33] text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
            >
              Đã hiểu, quay lại →
            </button>
          </div>
        ) : (
          /* Checkout / Payment confirmation step */
          <div className="p-6 sm:p-10 space-y-6 max-w-xl mx-auto">
            <div className="space-y-1 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--ai)]/10 text-[var(--ai)] text-xs font-bold mb-2">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Xác nhận thông tin thanh toán</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[var(--ink)] font-serif">
                Đăng ký {selectedPlan?.name}
              </h3>
              <p className="text-xs text-[var(--ink-2)]">
                Kiểm tra thông tin đơn hàng và phương thức thanh toán
              </p>
            </div>

            {/* Order Summary */}
            <div className="p-4 bg-[var(--surface-2)] border border-[var(--line)] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--ink-2)]">Gói lựa chọn:</span>
                <span className="font-bold text-[var(--ink)]">{selectedPlan?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-2)]">Giá gốc:</span>
                <span className="line-through text-[var(--ink-3)]">
                  {selectedPlan?.originalPrice.toLocaleString("vi-VN")}đ
                </span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600">
                  <span>Mã giảm giá ({appliedCoupon}):</span>
                  <span>-{(extraDiscountRate * 100)}%</span>
                </div>
              )}
              <div className="pt-2 border-t border-[var(--line)] flex justify-between text-sm">
                <span className="font-bold text-[var(--ink)]">Tổng thanh toán:</span>
                <span className="font-black text-[var(--ai)] text-base font-serif">
                  {selectedPlan && calculateFinalPrice(selectedPlan.price).toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>

            {/* Transfer details / Quick QR with Vietcombank & VietQR */}
            <div className="p-4 border border-[var(--line)] bg-[var(--surface)] space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
                  <QrCode className="w-4 h-4 text-[var(--ai)]" />
                  <span>Quét mã VietQR chuyển khoản tự động</span>
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20">
                  Tự động điền số tiền & nội dung
                </span>
              </div>

              {/* Dynamic VietQR with Fallback */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-[var(--surface-2)]/70 p-3.5 border border-[var(--line)]">
                <div className="bg-white p-2 border border-[#EADBCA] shadow-2xs shrink-0 text-center">
                  <Image
                    unoptimized
                    src={`https://img.vietqr.io/image/vietcombank-1050109670-compact2.png?amount=${selectedPlan ? calculateFinalPrice(selectedPlan.price) : 0}&addInfo=${encodeURIComponent(`PLUS ${user?.email ? user.email.split("@")[0].toUpperCase() : "HOCVIEN"}`)}&accountName=PHAN%20VAN%20QUOC`}
                    onError={(e) => {
                      e.currentTarget.src = "/images/vietcombank-qr.png";
                    }}
                    alt="VietQR Chuyển khoản Vietcombank"
                    width={176}
                    height={176}
                    className="w-44 h-auto mx-auto object-contain"
                  />
                  <div className="text-[10px] font-mono text-slate-500 mt-1">
                    VietQR • Napas 247
                  </div>
                </div>

                <div className="space-y-1.5 text-[var(--ink-2)] text-xs flex-1">
                  <p>• <strong>Ngân hàng:</strong> Vietcombank (Ngoại thương Việt Nam)</p>
                  <p>• <strong>Số tài khoản:</strong> <span className="font-mono font-bold text-[var(--ink)] text-sm">1050109670</span></p>
                  <p>• <strong>Chủ tài khoản:</strong> <span className="font-bold text-[var(--ink)]">PHAN VAN QUOC</span></p>
                  <p>• <strong>Số tiền:</strong> <span className="font-bold text-rose-600 dark:text-rose-400 font-mono text-sm">{selectedPlan && calculateFinalPrice(selectedPlan.price).toLocaleString("vi-VN")} đ</span></p>
                  <p>• <strong>Nội dung:</strong> <span className="font-mono font-bold text-[#CF9556] bg-[#FAF3EB] dark:bg-[#2D2833] px-2 py-0.5 border border-[#EADBCA] dark:border-[#423847]">PLUS {user?.email ? user.email.split("@")[0].toUpperCase() : "HOCVIEN"}</span></p>
                  <p className="text-[11px] text-[var(--ink-3)] pt-1 italic">
                    💡 Mở App ngân hàng bất kỳ, quét mã VietQR bên cạnh để tự động nhận diện tài khoản, số tiền và nội dung chuyển khoản.
                  </p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCheckoutStep(false)}
                className="flex-1 py-2.5 px-4 bg-[var(--surface-2)] border border-[var(--line)] text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface)] transition-all cursor-pointer"
              >
                ← Chọn gói khác
              </button>
              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={isSubmitting}
                className="flex-1 py-2.5 px-4 bg-[var(--ai)] hover:brightness-105 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? "Đang xử lý..." : "Xác nhận & Kích hoạt"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
