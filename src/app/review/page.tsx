import type { Metadata } from "next";
import ReviewPageClient from "./ReviewPageClient";

export const metadata: Metadata = {
  title: "Customer Review | Taxi Saver Thailand",
  description:
    "Share your travel experience with Taxi Saver Thailand. Rate your ride and leave a review.",
  alternates: {
    canonical: "/review",
  },
};

export default function ReviewPage() {
  return <ReviewPageClient />;
}
