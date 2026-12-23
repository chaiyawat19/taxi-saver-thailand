"use client";

import dynamic from "next/dynamic";
import Navbar from "../../../public/components/Navbar";
import ReviewsSection from "../../../public/components/ReviewsSection";

const Footer = dynamic(() => import("../../../public/components/Footer"), {
  ssr: true,
});

export default function ReviewPageClient() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#07131E]">
      {/* ── LAYER 50: Navbar ── */}
      <div className="w-full relative z-50">
        <Navbar />
      </div>

      {/* ── LAYER 20: Standalone Review Form ── */}
      <div className="relative z-20 pt-12 md:pt-16">
        <ReviewsSection formOnly />
      </div>

      {/* ── LAYER 10: Footer ── */}
      <div className="relative z-10">
        <Footer />
      </div>
    </main>
  );
}
