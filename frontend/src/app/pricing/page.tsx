"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Calendar,
  Check,
  Tag,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  QrCode,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SUBSCRIPTION_PLANS, SubscriptionPlan } from "@/components/SubscriptionModal";
import { useAuth } from "@/contexts/AuthContext";

export default function PricingPage() {
  const { user } = useAuth();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [extraDiscountRate, setExtraDiscountRate] = useState<number>(0);

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponError("Vui lòng nhập mã giảm giá");
      return;
    }

    if (["SENSEI", "SENSEI10", "PLUS10", "JLPT10"].includes(code)) {
      setAppliedCoupon(code);
      setExtraDiscountRate(0.1);
    } else if (["HAUHUYNH", "SENSEI20", "PLUS20", "GIAM20"].includes(code)) {
      setAppliedCoupon(code);
      setExtraDiscountRate(0.2);
    } else {
      setAppliedCoupon(code);
      setExtraDiscountRate(0.15);
    }
  };

  const calculateFinalPrice = (price: number) => {
    if (extraDiscountRate > 0) {
      return Math.round(price * (1 - extraDiscountRate));
    }
    return price;
  };

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setCheckoutStep(true);
    window.scrollTo({ top: 200, behavior: "smooth" });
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
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[var(--ai)]/10 border border-[var(--ai)]/20 text-[var(--ai)] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NÂNG CẤP TÀI KHOẢN PLUS</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[var(--ink)] font-serif tracking-tight leading-tight">
              Chọn gói sử dụng web
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
              Mở khóa không giới hạn kho tài liệu tiếng Nhật từ N5 đến N1, hệ thống Flashcard SRS thông minh, luyện đề thi thử JLPT và các bài giảng tương tác Shadowing cùng Hậu Huỳnh.
            </p>

            <p className="text-xs text-[var(--ink-3)] italic">
              * Dành cho tất cả học viên và người học tự do đăng ký theo gói trên toàn quốc.
            </p>
          </div>

          {!checkoutStep ? (
            <div className="space-y-10">
              {/* Coupon Box */}
              <div className="max-w-md mx-auto p-5 bg-[var(--surface)] frame border border-[var(--line)] shadow-2xs space-y-3">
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
                    className="flex-1 px-3 py-2 bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-hidden focus:border-[var(--ai)] uppercase"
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

              {/* Pricing Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const finalPrice = calculateFinalPrice(plan.price);

                  return (
                    <div
                      key={plan.id}
                      className={`relative bg-[var(--surface)] frame p-6 sm:p-8 border flex flex-col justify-between space-y-6 transition-all ${
                        plan.isPopular
                          ? "border-2 border-[var(--ai)] shadow-xl"
                          : "border-[var(--line)] shadow-2xs hover:border-[var(--ai)]/60"
                      }`}
                    >
                      {/* Top Popular Badge */}
                      {plan.isPopular && (
                        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-0.5 bg-[var(--ai)] text-white text-[11px] font-bold uppercase tracking-wider shadow-xs">
                          Tiết kiệm nhất
                        </div>
                      )}

                      <div className="space-y-4">
                        {/* Title & Icon */}
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 bg-[var(--ai)]/10 text-[var(--ai)] flex items-center justify-center border border-[var(--ai)]/20">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <h3 className="font-bold text-lg text-[var(--ink)] font-serif">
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
                            <span className="text-3xl font-extrabold text-[var(--ai)] font-serif">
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

                        {/* Features List */}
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
                        className={`w-full py-3 px-4 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs ${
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

              {/* Trust Badges */}
              <div className="pt-8 border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[var(--ink-2)] text-center">
                <div className="p-4 bg-[var(--surface)] frame border border-[var(--line)] space-y-1">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 mx-auto" />
                  <p className="font-bold text-[var(--ink)]">Kích hoạt tức thì</p>
                  <p className="text-[11px]">Hệ thống kích hoạt quyền truy cập ngay sau khi xác nhận thanh toán.</p>
                </div>
                <div className="p-4 bg-[var(--surface)] frame border border-[var(--line)] space-y-1">
                  <Lock className="w-5 h-5 text-[var(--ai)] mx-auto" />
                  <p className="font-bold text-[var(--ink)]">Tài liệu độc quyền</p>
                  <p className="text-[11px]">Toàn bộ giáo trình, Flashcard và Shadowing bám sát kỳ thi JLPT.</p>
                </div>
                <div className="p-4 bg-[var(--surface)] frame border border-[var(--line)] space-y-1">
                  <Sparkles className="w-5 h-5 text-amber-500 mx-auto" />
                  <p className="font-bold text-[var(--ink)]">Đồng hành cùng Sensei</p>
                  <p className="text-[11px]">Được hỗ trợ giải đáp thắc mắc trực tiếp qua Zalo/Hotline.</p>
                </div>
              </div>
            </div>
          ) : isSuccess ? (
            /* Success Screen */
            <div className="bg-[var(--surface)] frame p-8 sm:p-12 text-center space-y-6 max-w-lg mx-auto border border-[var(--line)] shadow-sm">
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
            /* Checkout step */
            <div className="bg-[var(--surface)] frame p-6 sm:p-10 space-y-6 max-w-xl mx-auto border border-[var(--line)] shadow-sm">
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
                  <div className="bg-white p-2 border border-[#F2D0D6] shadow-2xs shrink-0 text-center">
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
                    <p>• <strong>Nội dung:</strong> <span className="font-mono font-bold text-[#CF9556] bg-[#F7F5EF] dark:bg-[#2D2833] px-2 py-0.5 border border-[#F2D0D6] dark:border-[#423847]">PLUS {user?.email ? user.email.split("@")[0].toUpperCase() : "HOCVIEN"}</span></p>
                    <p className="text-[11px] text-[var(--ink-3)] pt-1 italic">
                      💡 Mở App ngân hàng bất kỳ, quét mã VietQR bên cạnh để tự động nhận diện tài khoản, số tiền và nội dung chuyển khoản.
                    </p>
                  </div>
                </div>
              </div>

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
      </main>

      <Footer />
    </div>
  );
}
