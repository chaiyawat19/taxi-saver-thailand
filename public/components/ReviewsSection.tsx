"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Send, CheckCircle2, MapPin, MessageSquareQuote, AlertCircle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface ReviewItem {
  id: string;
  createdAt: string;
  name: string;
  rating: number;
  route?: string;
  comment: string;
}

const REVIEWS_API_URL = process.env.NEXT_PUBLIC_REVIEWS_SHEET_URL || "";

const ROUTE_OPTIONS = [
  { value: "", labelTh: "เลือกเส้นทาง (ไม่บังคับ)", labelEn: "Select route (optional)" },
  { value: "BKK → Bangkok", labelTh: "สุวรรณภูมิ (BKK) → กรุงเทพฯ", labelEn: "Suvarnabhumi (BKK) → Bangkok" },
  { value: "BKK → Pattaya", labelTh: "สุวรรณภูมิ (BKK) → พัทยา", labelEn: "Suvarnabhumi (BKK) → Pattaya" },
  { value: "BKK → Hua Hin", labelTh: "สุวรรณภูมิ (BKK) → หัวหิน", labelEn: "Suvarnabhumi (BKK) → Hua Hin" },
  { value: "DMK → Bangkok", labelTh: "ดอนเมือง (DMK) → กรุงเทพฯ", labelEn: "Don Mueang (DMK) → Bangkok" },
  { value: "DMK → Pattaya", labelTh: "ดอนเมือง (DMK) → พัทยา", labelEn: "Don Mueang (DMK) → Pattaya" },
  { value: "Other", labelTh: "เส้นทางอื่น ๆ", labelEn: "Other route" },
];

export default function ReviewsSection() {
  const { language } = useLanguage();
  const isTh = language === "th";

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(Boolean(REVIEWS_API_URL));

  // Form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [route, setRoute] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [website, setWebsite] = useState<string>(""); // Honeypot
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (!REVIEWS_API_URL) {
      setLoadingReviews(false);
      return;
    }

    let cancelled = false;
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

    return () => {
      cancelled = true;
    };
  }, []);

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
          route,
          comment: comment.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        setSubmitStatus("success");
        setName("");
        setRoute("");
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

  return (
    <section id="reviews" className="relative w-full bg-[#1DA58C] overflow-hidden scroll-mt-20">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />

      <div className="relative max-w-[1400px] mx-auto px-6 md:px-12 xl:px-16 py-20 md:py-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/80 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-4">
            <MessageSquareQuote className="w-3.5 h-3.5" />
            {isTh ? "รีวิวจากลูกค้า" : "Customer Reviews"}
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
            {isTh ? "ความประทับใจจากผู้เดินทาง" : "Trusted by Travellers"}
          </h2>
          <p className="text-white/80 text-sm sm:text-base mt-3">
            {isTh
              ? "แบ่งปันประสบการณ์การเดินทางกับ Taxi Saver Thailand เพื่อช่วยให้ผู้เดินทางท่านอื่นมั่นใจยิ่งขึ้น"
              : "Share your ride experience with Taxi Saver Thailand to help fellow travellers book with confidence."}
          </p>

          {totalCount > 0 && (
            <div className="inline-flex items-center gap-3 mt-6 bg-white/15 backdrop-blur-sm border border-white/25 rounded-2xl px-5 py-2.5 text-white">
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
              <span className="text-white/75 text-xs sm:text-sm">
                ({totalCount} {isTh ? "รีวิว" : totalCount === 1 ? "review" : "reviews"})
              </span>
            </div>
          )}
        </motion.div>

        <div className={`grid grid-cols-1 ${reviews.length > 0 || loadingReviews ? "lg:grid-cols-12" : "max-w-2xl mx-auto"} gap-8 items-start`}>
          {/* Approved Reviews Grid */}
          {(reviews.length > 0 || loadingReviews) && (
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loadingReviews
                ? [1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="bg-white/15 border border-white/20 rounded-2xl p-5 animate-pulse space-y-3"
                    >
                      <div className="h-4 w-24 bg-white/25 rounded" />
                      <div className="h-14 w-full bg-white/20 rounded" />
                      <div className="h-3 w-28 bg-white/20 rounded" />
                    </div>
                  ))
                : reviews.slice(0, 6).map((rev) => (
                    <motion.div
                      key={rev.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="bg-white rounded-2xl p-5 shadow-lg border border-white/40 flex flex-col justify-between gap-4"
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
                          {rev.route && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1DA58C] bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                              <MapPin className="w-3 h-3" />
                              {rev.route}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-400">
                        <span className="font-bold text-slate-800">{rev.name}</span>
                        {rev.createdAt && <span>{rev.createdAt.slice(0, 10)}</span>}
                      </div>
                    </motion.div>
                  ))}
            </div>
          )}

          {/* Review Submission Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`${reviews.length > 0 || loadingReviews ? "lg:col-span-5" : "w-full"} bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/60`}
          >
            <h3 className="text-xl font-bold text-slate-900">
              {isTh ? "ให้คะแนนและเขียนรีวิว" : "Rate & Write a Review"}
            </h3>
            <p className="text-slate-500 text-sm mt-1 mb-6">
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
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {isTh ? "คะแนนความพึงพอใจ" : "Your Rating"} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`${star} stars`}
                          className="p-1 transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 transition-colors ${
                              star <= activeRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-amber-600 ml-1">
                      {ratingLabel(activeRating)}
                    </span>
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1DA58C] focus:ring-2 focus:ring-[#1DA58C]/15"
                  />
                </div>

                {/* Route */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {isTh ? "เส้นทางที่เดินทาง" : "Route"}
                  </label>
                  <select
                    suppressHydrationWarning
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#1DA58C] focus:ring-2 focus:ring-[#1DA58C]/15"
                  >
                    {ROUTE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isTh ? opt.labelTh : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {isTh ? "ความคิดเห็น" : "Your Review"} <span className="text-red-500">*</span>
                  </label>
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1DA58C] focus:ring-2 focus:ring-[#1DA58C]/15"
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
                  className="w-full flex items-center justify-center gap-2 bg-[#1DA58C] hover:bg-[#178a74] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-md cursor-pointer"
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
    </section>
  );
}
