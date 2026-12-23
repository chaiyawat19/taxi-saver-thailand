"use client";

import { RefObject } from "react";
import { motion } from "framer-motion";

interface StickerConfig {
  id: string;
  posClass: string;
  baseRotate: number;
  hoverRotate: number;
  dragRotate: number;
  floatDuration: number;
  renderSvg: () => React.ReactNode;
}

const STICKERS: StickerConfig[] = [
  {
    id: "taxi",
    posClass: "top-6 left-4 xl:left-10",
    baseRotate: -8,
    hoverRotate: -3,
    dragRotate: 5,
    floatDuration: 3.6,
    renderSvg: () => (
      <svg viewBox="0 0 120 96" className="w-24 xl:w-28 h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]">
        {/* Die-cut white backing */}
        <rect x="8" y="10" width="104" height="76" rx="28" fill="#ffffff" />
        <g transform="translate(14, 16)">
          {/* Roof Taxi sign */}
          <rect x="33" y="4" width="26" height="12" rx="4" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.5" />
          <text x="46" y="13" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#1E293B" fontFamily="sans-serif">
            TAXI
          </text>
          {/* Car body top */}
          <path
            d="M22 30 C24 18, 32 15, 46 15 C60 15, 68 18, 70 30 Z"
            fill="#38BDF8"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          {/* Windows */}
          <path d="M27 29 C29 21, 35 19, 44 19 L44 29 Z" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2" />
          <path d="M48 19 C57 19, 63 21, 65 29 L48 29 Z" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2" />
          {/* Car body lower */}
          <rect x="10" y="29" width="72" height="24" rx="11" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
          {/* Checker stripe */}
          <rect x="26" y="39" width="6" height="5" fill="#1E293B" />
          <rect x="38" y="39" width="6" height="5" fill="#1E293B" />
          <rect x="50" y="39" width="6" height="5" fill="#1E293B" />
          <rect x="62" y="39" width="6" height="5" fill="#1E293B" />
          {/* Headlight & taillight */}
          <circle cx="15" cy="39" r="3.5" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="77" cy="39" r="3.5" fill="#FB7185" stroke="#1E293B" strokeWidth="1.8" />
          {/* Wheels */}
          <circle cx="27" cy="54" r="8.5" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="27" cy="54" r="3.5" fill="#E2E8F0" />
          <circle cx="65" cy="54" r="8.5" fill="#334155" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="65" cy="54" r="3.5" fill="#E2E8F0" />
        </g>
      </svg>
    ),
  },
  {
    id: "suitcase",
    posClass: "top-1/2 -translate-y-1/2 left-8 xl:left-20",
    baseRotate: 7,
    hoverRotate: 2,
    dragRotate: -6,
    floatDuration: 4.1,
    renderSvg: () => (
      <svg viewBox="0 0 100 118" className="w-20 xl:w-24 h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]">
        {/* Die-cut white backing */}
        <rect x="8" y="6" width="84" height="106" rx="24" fill="#ffffff" />
        <g transform="translate(15, 12)">
          {/* Handle */}
          <path d="M24 18 L24 8 C24 5, 26 4, 30 4 L40 4 C44 4, 46 5, 46 8 L46 18" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          {/* Suitcase body */}
          <rect x="10" y="18" width="50" height="66" rx="13" fill="#3668FF" stroke="#1E293B" strokeWidth="2.5" />
          {/* Ridges */}
          <line x1="22" y1="27" x2="22" y2="75" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="35" y1="27" x2="35" y2="75" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="48" y1="27" x2="48" y2="75" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
          {/* Cute travel patches */}
          <circle cx="24" cy="42" r="7" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="36" y="54" width="16" height="11" rx="3" fill="#34D399" stroke="#1E293B" strokeWidth="1.8" transform="rotate(-10 44 59)" />
          {/* Wheels */}
          <circle cx="20" cy="88" r="4.5" fill="#334155" stroke="#1E293B" strokeWidth="2" />
          <circle cx="50" cy="88" r="4.5" fill="#334155" stroke="#1E293B" strokeWidth="2" />
        </g>
      </svg>
    ),
  },
  {
    id: "five-star",
    posClass: "bottom-8 left-4 xl:left-12",
    baseRotate: -11,
    hoverRotate: -4,
    dragRotate: 8,
    floatDuration: 3.3,
    renderSvg: () => (
      <svg viewBox="0 0 112 108" className="w-20 xl:w-24 h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]">
        {/* Die-cut white backing */}
        <circle cx="56" cy="54" r="48" fill="#ffffff" />
        <circle cx="56" cy="54" r="41" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
        {/* Star */}
        <path
          d="M56 22 L63.8 37.8 L81.2 40.3 L68.6 52.6 L71.6 70 L56 61.8 L40.4 70 L43.4 52.6 L30.8 40.3 L48.2 37.8 Z"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="33" y="69" width="46" height="18" rx="9" fill="#1E293B" />
        <text x="56" y="81.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FBBF24" fontFamily="sans-serif">
          5 ★
        </text>
      </svg>
    ),
  },
  {
    id: "airplane",
    posClass: "top-6 right-4 xl:right-12",
    baseRotate: 10,
    hoverRotate: 3,
    dragRotate: -8,
    floatDuration: 3.8,
    renderSvg: () => (
      <svg viewBox="0 0 124 96" className="w-24 xl:w-28 h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]">
        {/* Die-cut white backing */}
        <rect x="8" y="10" width="108" height="76" rx="34" fill="#ffffff" />
        <g transform="translate(14, 16)">
          {/* Cloud */}
          <path
            d="M16 54 C10 54, 7 49, 10 44 C12 40, 17 40, 20 42 C23 37, 31 38, 33 44 C37 44, 39 49, 36 53 C34 54, 24 54, 16 54 Z"
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="2"
          />
          {/* Wing back */}
          <path d="M48 26 L38 10 L50 10 L64 26 Z" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Tail */}
          <path d="M24 30 L16 16 L26 16 L36 30 Z" fill="#3668FF" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Fuselage */}
          <path
            d="M22 34 C22 26, 36 24, 62 24 C78 24, 88 29, 88 35 C88 41, 78 44, 62 44 L30 44 C24 44, 22 40, 22 34 Z"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          {/* Cockpit & windows */}
          <path d="M72 27 C78 27, 83 30, 84 33 L72 33 Z" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="42" cy="33" r="2.6" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="51" cy="33" r="2.6" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="60" cy="33" r="2.6" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.5" />
          {/* Wing front */}
          <path d="M46 39 L34 55 L48 55 L64 39 Z" fill="#3668FF" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      </svg>
    ),
  },
  {
    id: "pin-bkk",
    posClass: "top-1/2 -translate-y-1/2 right-8 xl:right-20",
    baseRotate: -7,
    hoverRotate: -2,
    dragRotate: 6,
    floatDuration: 4.3,
    renderSvg: () => (
      <svg viewBox="0 0 100 116" className="w-20 xl:w-24 h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]">
        {/* Die-cut white backing */}
        <path
          d="M50 6 C26 6, 8 24, 8 47 C8 74, 38 104, 50 110 C62 104, 92 74, 92 47 C92 24, 74 6, 50 6 Z"
          fill="#ffffff"
        />
        {/* Pin body */}
        <path
          d="M50 13 C30 13, 15 28, 15 47 C15 69, 41 95, 50 101 C59 95, 85 69, 85 47 C85 28, 70 13, 50 13 Z"
          fill="#FB7185"
          stroke="#1E293B"
          strokeWidth="2.5"
        />
        <circle cx="50" cy="46" r="19" fill="#ffffff" stroke="#1E293B" strokeWidth="2.2" />
        <text x="50" y="50" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1E293B" fontFamily="sans-serif">
          BKK
        </text>
      </svg>
    ),
  },
  {
    id: "safe-trip",
    posClass: "bottom-8 right-4 xl:right-12",
    baseRotate: 8,
    hoverRotate: 2,
    dragRotate: -6,
    floatDuration: 3.5,
    renderSvg: () => (
      <svg viewBox="0 0 132 76" className="w-28 xl:w-32 h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)]">
        {/* Die-cut white backing */}
        <rect x="4" y="4" width="124" height="68" rx="22" fill="#ffffff" />
        <rect x="10" y="10" width="112" height="56" rx="17" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.8" />
        <circle cx="28" cy="38" r="11" fill="#10B981" />
        <path d="M23 38 L26.5 41.5 L33.5 34.5" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="77" y="34" textAnchor="middle" fontSize="12" fontWeight="900" fill="#065F46" fontFamily="sans-serif">
          SAFE TRIP
        </text>
        <text x="77" y="49" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#059669" fontFamily="sans-serif">
          NO DEPOSIT
        </text>
      </svg>
    ),
  },
];

export default function ReviewStickers({
  constraintsRef,
}: {
  constraintsRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <>
      {STICKERS.map((sticker) => (
        <motion.div
          key={sticker.id}
          drag
          dragConstraints={constraintsRef}
          dragMomentum={false}
          initial={{ rotate: sticker.baseRotate }}
          whileHover={{ scale: 1.08, rotate: sticker.hoverRotate }}
          whileDrag={{ scale: 1.15, rotate: sticker.dragRotate, zIndex: 50 }}
          className={`hidden lg:block absolute z-30 cursor-grab active:cursor-grabbing select-none touch-none ${sticker.posClass}`}
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: sticker.floatDuration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {sticker.renderSvg()}
          </motion.div>
        </motion.div>
      ))}
    </>
  );
}
