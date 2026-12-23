import type { Metadata } from "next";
import ReviewPageClient from "./ReviewPageClient";

export const metadata: Metadata = {
  title: "Rate Your Ride ⭐ | Taxi Saver Thailand",
  description:
    "Thank you for riding with Taxi Saver Thailand! Tap here to rate your trip (1–5 stars) and share your feedback.",
  alternates: {
    canonical: "https://www.taxisaverthailand.com/review",
  },
  openGraph: {
    title: "Rate Your Ride ⭐ | Taxi Saver Thailand",
    description:
      "Thank you for riding with Taxi Saver Thailand! Tap here to rate your trip (1–5 stars) and share your feedback.",
    url: "https://www.taxisaverthailand.com/review",
    siteName: "Taxi Saver Thailand",
    images: [
      {
        url: "https://www.taxisaverthailand.com/images/og-review.jpg",
        width: 1200,
        height: 675,
        alt: "Rate Your Ride with Taxi Saver Thailand",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rate Your Ride ⭐ | Taxi Saver Thailand",
    description:
      "Thank you for riding with Taxi Saver Thailand! Tap here to rate your trip (1–5 stars) and share your feedback.",
    images: ["https://www.taxisaverthailand.com/images/og-review.jpg"],
  },
};

export default function ReviewPage() {
  return <ReviewPageClient />;
}
