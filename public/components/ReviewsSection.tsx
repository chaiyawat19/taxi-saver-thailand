"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Send,
  CheckCircle2,
  MessageSquareQuote,
  AlertCircle,
  Quote,
  ShieldCheck,
  X,
  ChevronDown,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface ReviewItem {
  id: string;
  createdAt: string;
  name: string;
  rating: number;
  comment: string;
}

const REVIEWS_API_URL = process.env.NEXT_PUBLIC_REVIEWS_SHEET_URL || "";

const REVIEW_HELPER_CHIPS = [
  { th: "คนขับตรงเวลา", en: "Driver was on time" },
  { th: "รถสะอาด แอร์เย็น", en: "Clean & comfortable car" },
  { th: "คนขับสุภาพ ขับปลอดภัย", en: "Polite & safe driver" },
  { th: "ราคาตรงตามที่จอง", en: "Fair & fixed price" },
  { th: "ช่วยยกกระเป๋าดีมาก", en: "Helpful with luggage" },
  { th: "บริการดี ประทับใจ", en: "Great service" },
];

const AVATAR_GRADIENTS = [
  "from-emerald-400 to-teal-600",
  "from-blue-400 to-indigo-600",
  "from-amber-400 to-orange-500",
  "from-rose-400 to-pink-600",
  "from-violet-400 to-purple-600",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getAvatarGradient(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

function formatReviewDate(raw: string, isTh: boolean): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return raw.slice(0, 10);
  }
  return new Intl.DateTimeFormat(isTh ? "th-TH" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export default function ReviewsSection({ formOnly = false }: { formOnly?: boolean }) {
  const { language } = useLanguage();
  const isTh = language === "th";

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(!formOnly && Boolean(REVIEWS_API_URL));

  // View all modal state
  const [showAllModal, setShowAllModal] = useState<boolean>(false);
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<"all" | "7d" | "30d">("all");
  const [dateSort, setDateSort] = useState<"newest" | "oldest">("newest");
  const [visibleCount, setVisibleCount] = useState<number>(10);

  // Form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [website, setWebsite] = useState<string>(""); // Honeypot
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (!showAllModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAllModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showAllModal]);

  useEffect(() => {
    if (formOnly || !REVIEWS_API_URL) {
      setLoadingReviews(false);
      return;
    }

    let cancelled = false;
    const fetchReviews = () => {
      fetch(REVIEWS_API_URL)
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          if (data?.ok && Array.isArray(data.reviews)) {
            setReviews(data.reviews);
            setAverageRating(Number(data.averageRating) || 0);
            setTotalCount(Number(data.totalCount) || data.reviews.length);
          }
        })
        .catch(() => {
          // Keep silent fallback if sheet endpoint is unreachable
        })
        .finally(() => {
          if (!cancelled) setLoadingReviews(false);
        });
    };

    fetchReviews();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") fetchReviews();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [formOnly]);

  const ratingLabel = (val: number) => {
    if (isTh) {
      return ["", "ควรปรับปรุง", "พอใช้", "ปานกลาง", "ดีมาก", "ยอดเยี่ยม"][val] || "";
    }
    return ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][val] || "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage(isTh ? "กรุณากรอกชื่อของคุณ" : "Please enter your name.");
      return;
    }
    if (rating < 1 || rating > 5) {
      setErrorMessage(isTh ? "กรุณาเลือกคะแนน 1–5 ดาว" : "Please select a 1–5 star rating.");
      return;
    }
    if (!comment.trim()) {
      setErrorMessage(isTh ? "กรุณาเขียนข้อความรีวิว" : "Please write a short comment.");
      return;
    }

    if (!REVIEWS_API_URL) {
      setSubmitStatus("error");
      setErrorMessage(
        isTh
          ? "ยังไม่ได้เชื่อมต่อ Google Sheet URL (NEXT_PUBLIC_REVIEWS_SHEET_URL)"
          : "Google Sheet URL is not configured yet (NEXT_PUBLIC_REVIEWS_SHEET_URL)."
      );
      return;
    }

    setSubmitting(true);
    setSubmitStatus("idle");

    try {
      const res = await fetch(REVIEWS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          name: name.trim(),
          rating,
          comment: comment.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        setSubmitStatus("success");
        setName("");
        setComment("");
        setRating(5);
      } else {
        setSubmitStatus("error");
        setErrorMessage(
          data?.error || (isTh ? "ไม่สามารถส่งรีวิวได้ กรุณาลองใหม่อีกครั้ง" : "Could not submit review. Please try again.")
        );
      }
    } catch {
      setSubmitStatus("error");
      setErrorMessage(
        isTh ? "เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง" : "Connection error. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating || rating;

  // Show latest 15 approved reviews in marquee
  const marqueeSource = reviews.slice(0, 15);
  const marqueeHalf: ReviewItem[] = [];
  if (marqueeSource.length > 0) {
    const minCardsPerHalf = 6;
    while (marqueeHalf.length < minCardsPerHalf) {
      marqueeHalf.push(...marqueeSource);
    }
  }
  const marqueeDurationSec = Math.max(48, marqueeHalf.length * 9);
  const marqueeDurationMobileSec = Math.max(18, Math.round(marqueeDurationSec * 0.42));

  const nowMs = Date.now();
  const filteredReviews = reviews
    .filter((r) => (starFilter === null ? true : r.rating === starFilter))
    .filter((r) => {
      if (dateRange === "all") return true;
      const ts = new Date(r.createdAt).getTime();
      if (Number.isNaN(ts)) return false;
      const maxAgeDays = dateRange === "7d" ? 7 : 30;
      return nowMs - ts <= maxAgeDays * 24 * 60 * 60 * 1000;
    })
    .slice()
    .sort((a, b) => {
      const ta = new Date(a.createdAt).getTime() || 0;
      const tb = new Date(b.createdAt).getTime() || 0;
      return dateSort === "newest" ? tb - ta : ta - tb;
    });

  const renderReviewCard = (rev: ReviewItem, keyPrefix: string, idx: number) => (
    <div
      key={`${keyPrefix}-${rev.id}-${idx}`}
      className="w-[280px] sm:w-[340px] h-[236px] sm:h-[244px] flex-shrink-0 bg-white/[0.98] rounded-2xl p-5 shadow-[0_8px_22px_rgba(0,0,0,0.14)] border border-white/60 flex flex-col gap-3 transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-[0_14px_28px_rgba(0,0,0,0.18)]"
    >
      <div className="flex-1 min-h-0 space-y-3 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= rev.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-200"
                }`}
              />
            ))}
          </div>
          <Quote className="w-5 h-5 text-[#1DA58C]/25" />
        </div>

        <p className="text-slate-700 text-sm leading-relaxed line-clamp-4">
          &ldquo;{rev.comment}&rdquo;
        </p>
      </div>

      <div className="mt-auto shrink-0 flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarGradient(rev.name)} flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0 shadow-sm`}
          >
            {getInitials(rev.name)}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-800 text-xs sm:text-sm truncate">
              {rev.name}
            </p>
            <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
              <ShieldCheck className="w-3 h-3" />
              {isTh ? "ผู้โดยสารจริง" : "Verified Passenger"}
            </p>
          </div>
        </div>
        {rev.createdAt && (
          <span className="text-[11px] text-slate-400 flex-shrink-0">
            {formatReviewDate(rev.createdAt, isTh)}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <section
      id="reviews"
      className="relative w-full bg-[#1DA58C] overflow-hidden scroll-mt-20"
    >
      <style>{`
        @keyframes reviewsMarqueeLTR {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }
        .reviews-marquee-track {
          display: flex;
          width: max-content;
          animation: reviewsMarqueeLTR var(--marquee-duration-mobile, 22s) linear infinite;
          will-change: transform;
        }
        @media (min-width: 768px) {
          .reviews-marquee-track {
            animation-duration: var(--marquee-duration, 48s);
          }
        }
        .reviews-marquee-wrapper:hover .reviews-marquee-track {
          animation-play-state: paused;
        }
      `}</style>

      {/* Dot texture */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />

      <div className="relative py-20 md:py-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-[1400px] mx-auto px-6 md:px-12 xl:px-16 text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
            {isTh ? "ความประทับใจจากผู้โดยสาร" : "Trusted by Passengers"}
          </h2>
          <p className="text-white/80 text-sm sm:text-base mt-3 max-w-2xl mx-auto">
            {isTh
              ? "แบ่งปันประสบการณ์การเดินทางกับ Taxi Saver Thailand เพื่อช่วยให้ผู้เดินทางท่านอื่นมั่นใจยิ่งขึ้น"
              : "Share your ride experience with Taxi Saver Thailand to help fellow travellers book with confidence."}
          </p>

          {totalCount > 0 && (
            <div className="inline-flex items-center gap-3 mt-6 bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl px-5 py-2.5 text-white shadow-lg">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(averageRating)
                        ? "fill-amber-300 text-amber-300"
                        : "text-white/40"
                    }`}
                  />
                ))}
              </div>
              <span className="font-extrabold text-base">{averageRating.toFixed(1)}</span>
              <span className="text-white/80 text-xs sm:text-sm">
                ({totalCount} {isTh ? "รีวิว" : totalCount === 1 ? "review" : "reviews"})
              </span>
            </div>
          )}
        </motion.div>

        {/* Row 1: Full-width Infinite Left-to-Right Marquee Row */}
        {(reviews.length > 0 || loadingReviews) && (
          <div className="relative w-full mb-14">
            {/* Edge gradient fade */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-28 bg-gradient-to-r from-[#1DA58C] to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-28 bg-gradient-to-l from-[#1DA58C] to-transparent z-10" />

            {loadingReviews ? (
              <div className="max-w-[1400px] mx-auto px-6 md:px-12 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="bg-white/15 border border-white/20 rounded-2xl p-5 animate-pulse space-y-3"
                  >
                    <div className="h-4 w-24 bg-white/25 rounded" />
                    <div className="h-14 w-full bg-white/20 rounded" />
                    <div className="h-3 w-28 bg-white/20 rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="reviews-marquee-wrapper overflow-hidden pt-5 pb-10 -mb-7">
                <div
                  className="reviews-marquee-track"
                  style={
                    {
                      "--marquee-duration": `${marqueeDurationSec}s`,
                      "--marquee-duration-mobile": `${marqueeDurationMobileSec}s`,
                    } as React.CSSProperties
                  }
                >
                  <div className="flex gap-4 sm:gap-5 pr-4 sm:pr-5">
                    {marqueeHalf.map((rev, idx) => renderReviewCard(rev, "a", idx))}
                  </div>
                  <div className="flex gap-4 sm:gap-5 pr-4 sm:pr-5" aria-hidden="true">
                    {marqueeHalf.map((rev, idx) => renderReviewCard(rev, "b", idx))}
                  </div>
                </div>
              </div>
            )}

            {!loadingReviews && reviews.length > 0 && (
              <div className="mt-6 flex justify-center px-6">
                <button
                  type="button"
                  onClick={() => {
                    setStarFilter(null);
                    setDateRange("all");
                    setDateSort("newest");
                    setVisibleCount(10);
                    setShowAllModal(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all cursor-pointer shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                >
                  <MessageSquareQuote className="w-4 h-4 text-white" />
                  <span>
                    {isTh
                      ? `ดูรีวิวทั้งหมด (${totalCount})`
                      : `View All Reviews (${totalCount})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Row 2: Review Submission Form */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl border border-white/60"
          >
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              {isTh ? "ให้คะแนนและเขียนรีวิว" : "Rate & Write a Review"}
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm mt-1 mb-5 sm:mb-6">
              {isTh
                ? "ใช้บริการกับเราแล้วเป็นอย่างไรบ้าง? บอกเล่าให้เราฟังได้เลย"
                : "How was your trip with us? We'd love to hear your feedback."}
            </p>

            {submitStatus === "success" ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 text-lg">
                    {isTh ? "ขอบคุณสำหรับรีวิวครับ!" : "Thank you for your review!"}
                  </p>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {isTh
                      ? "รีวิวของคุณถูกบันทึกลงระบบเรียบร้อยแล้ว และจะแสดงบนหน้าเว็บหลังจากทีมงานตรวจสอบ"
                      : "Your feedback has been saved and will appear on our site after verification."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitStatus("idle")}
                  className="px-5 py-2.5 rounded-xl bg-[#1DA58C] hover:bg-[#178a74] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {isTh ? "เขียนรีวิวเพิ่มเติม" : "Write Another Review"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                {/* 1-5 Star Rating */}
                <div className="rounded-2xl border-2 border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white to-amber-50/50 p-3.5 sm:p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <label className="block text-sm font-bold text-slate-900">
                        {isTh ? "คะแนนความพึงพอใจ" : "Your Rating"} <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] sm:text-xs text-slate-500 block">
                        {isTh ? "แตะเลือกจำนวนดาวที่ต้องการให้คะแนน" : "Tap a star to rate your experience"}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-amber-800 shadow-xs whitespace-nowrap flex-shrink-0">
                      <span>{activeRating}/5</span>
                      <span>·</span>
                      <span>{ratingLabel(activeRating)}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isActive = star <= activeRating;
                      const isSelected = star === rating;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`${star} stars`}
                          aria-pressed={isSelected}
                          className={`group flex flex-col items-center justify-center gap-0.5 sm:gap-1 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 transition-all duration-150 cursor-pointer select-none ${
                            isActive
                              ? "bg-amber-50 border-amber-400 shadow-sm hover:scale-[1.03] active:scale-95"
                              : "bg-white border-slate-200 hover:border-amber-300 hover:bg-amber-50/40 active:scale-95"
                          }`}
                        >
                          <Star
                            className={`w-6 h-6 sm:w-8 sm:h-8 transition-all duration-150 ${
                              isActive
                                ? "fill-amber-400 text-amber-400 drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)] scale-105"
                                : "text-slate-300 group-hover:text-amber-300"
                            }`}
                          />
                          <span
                            className={`text-[10px] sm:text-[11px] font-bold ${
                              isActive ? "text-amber-800" : "text-slate-400"
                            }`}
                          >
                            {star}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {isTh ? "ชื่อของคุณ" : "Your Name"} <span className="text-red-500">*</span>
                  </label>
                  <input
                    suppressHydrationWarning
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    placeholder={isTh ? "เช่น คุณธนพล / Sarah K." : "e.g. Sarah K. / Thanapol"}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1DA58C] focus:ring-2 focus:ring-[#1DA58C]/15"
                  />
                </div>

                {/* Comment */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-semibold text-slate-700">
                      {isTh ? "ความคิดเห็น" : "Your Review"} <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] font-medium text-slate-400">
                      {comment.length}/1000
                    </span>
                  </div>

                  {/* Shopee-style Quick Helper Chips */}
                  <div className="mb-2.5">
                    <p className="text-xs text-slate-500 mb-1.5">
                      {isTh ? "แตะเพื่อเพิ่มข้อความแนะนำ:" : "Tap to add quick feedback:"}
                    </p>
                    <div className="flex sm:flex-wrap gap-1.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {REVIEW_HELPER_CHIPS.map((chip) => {
                        const text = isTh ? chip.th : chip.en;
                        const isAdded = comment.includes(text);
                        return (
                          <button
                            key={chip.en}
                            type="button"
                            onClick={() => {
                              if (isAdded) {
                                const cleaned = comment
                                  .split(", ")
                                  .filter((part) => part.trim() !== text)
                                  .join(", ")
                                  .replace(text, "")
                                  .replace(/^,\s*|,\s*$/g, "")
                                  .trim();
                                setComment(cleaned);
                              } else {
                                const next = comment.trim() ? `${comment.trim()}, ${text}` : text;
                                setComment(next.slice(0, 1000));
                              }
                            }}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 sm:py-1 text-xs font-medium border transition-all cursor-pointer select-none whitespace-nowrap flex-shrink-0 ${
                              isAdded
                                ? "bg-emerald-50 border-[#1DA58C] text-[#178a74]"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:border-[#1DA58C]/60 hover:bg-emerald-50/40"
                            }`}
                          >
                            <span>{isAdded ? "✓" : "+"}</span>
                            <span>{text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <textarea
                    suppressHydrationWarning
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={1000}
                    placeholder={
                      isTh
                        ? "เล่าประสบการณ์ความตรงเวลา สภาพรถ หรือบริการของคนขับ..."
                        : "Share about punctuality, car cleanliness, or driver service..."
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1DA58C] focus:ring-2 focus:ring-[#1DA58C]/15"
                  />
                </div>

                {errorMessage && (
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 bg-[#1DA58C] hover:bg-[#178a74] disabled:opacity-60 text-white font-bold text-base sm:text-sm py-3.5 sm:py-3 rounded-xl transition-all shadow-md cursor-pointer active:scale-[0.99]"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? isTh
                      ? "กำลังส่งรีวิว..."
                      : "Submitting..."
                    : isTh
                    ? "ส่งรีวิว"
                    : "Submit Review"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>

      {/* All Reviews Modal */}
      <AnimatePresence>
        {showAllModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAllModal(false)}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-slate-50/70">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                    {isTh ? "รีวิวจากลูกค้าทั้งหมด" : "All Customer Reviews"}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.round(averageRating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-extrabold text-slate-800">
                      {averageRating.toFixed(1)}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({totalCount} {isTh ? "รีวิว" : totalCount === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllModal(false)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Star & Date Filter Bar */}
              <div className="px-6 py-3.5 border-b border-slate-100 bg-white space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStarFilter(null);
                      setVisibleCount(10);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      starFilter === null
                        ? "bg-[#1DA58C] text-white border-[#1DA58C]"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {isTh ? `ทั้งหมด (${reviews.length})` : `All (${reviews.length})`}
                  </button>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = reviews.filter((r) => r.rating === star).length;
                    if (count === 0) return null;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setStarFilter(star);
                          setVisibleCount(10);
                        }}
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                          starFilter === star
                            ? "bg-amber-50 text-amber-800 border-amber-400"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <span>{star}</span>
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>({count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Date range + Sort controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "all", th: "ทุกช่วงเวลา", en: "All time" },
                        { id: "7d", th: "7 วันล่าสุด", en: "Last 7 days" },
                        { id: "30d", th: "30 วันล่าสุด", en: "Last 30 days" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDateRange(opt.id);
                          setVisibleCount(10);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                          dateRange === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {isTh ? opt.th : opt.en}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDateSort((prev) => (prev === "newest" ? "oldest" : "newest"))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    <span>{isTh ? "เรียง:" : "Sort:"}</span>
                    <span className="font-bold text-[#1DA58C]">
                      {dateSort === "newest"
                        ? isTh
                          ? "ล่าสุดก่อน"
                          : "Newest first"
                        : isTh
                        ? "เก่าสุดก่อน"
                        : "Oldest first"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div
                data-lenis-prevent
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 bg-slate-50/50"
              >
                {filteredReviews.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    {isTh
                      ? "ไม่พบรีวิวในช่วงวันที่และคะแนนที่เลือก"
                      : "No reviews match the selected rating and date filter."}
                  </div>
                ) : (
                <div className="columns-1 sm:columns-2 gap-4 space-y-4">
                  {filteredReviews.slice(0, visibleCount).map((rev) => (
                    <div
                      key={`modal-${rev.id}`}
                      className="break-inside-avoid bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= rev.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                          <Quote className="w-4 h-4 text-[#1DA58C]/30" />
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarGradient(rev.name)} flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0`}
                          >
                            {getInitials(rev.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 text-xs sm:text-sm truncate">
                              {rev.name}
                            </p>
                            <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                              <ShieldCheck className="w-3 h-3" />
                              {isTh ? "ผู้โดยสารจริง" : "Verified Passenger"}
                            </p>
                          </div>
                        </div>
                        {rev.createdAt && (
                          <span className="text-[11px] text-slate-400 flex-shrink-0">
                            {formatReviewDate(rev.createdAt, isTh)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                )}

                {filteredReviews.length > visibleCount && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 10)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold shadow-xs transition-all cursor-pointer"
                    >
                      <span>{isTh ? "โหลดรีวิวเพิ่มเติม" : "Load More Reviews"}</span>
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
