/**
 * Google Apps Script for Taxi Saver Thailand — Customer Reviews
 *
 * Setup:
 * 1. Create a Google Sheet and rename the first tab to: Reviews
 * 2. In row 1, add headers:
 *    id | created_at | name | rating | route | comment | status
 * 3. Open Extensions > Apps Script, paste this code, and Save.
 * 4. Click Deploy > New deployment > Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL and set it as NEXT_PUBLIC_REVIEWS_SHEET_URL in .env.local & Vercel.
 */

const SHEET_NAME = "Reviews";

function getReviewsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["id", "created_at", "name", "rating", "route", "comment", "status"]);
  }
  return sheet;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  try {
    const sheet = getReviewsSheet();
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) {
      return jsonResponse({ ok: true, reviews: [], averageRating: 0, totalCount: 0 });
    }

    const headers = rows[0].map((h) => String(h).trim().toLowerCase());
    const idx = {
      id: headers.indexOf("id"),
      created_at: headers.indexOf("created_at"),
      name: headers.indexOf("name"),
      rating: headers.indexOf("rating"),
      route: headers.indexOf("route"),
      comment: headers.indexOf("comment"),
      status: headers.indexOf("status"),
    };

    const reviews = [];
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const status = idx.status >= 0 ? String(row[idx.status] || "").trim().toLowerCase() : "";
      if (status !== "approved") continue;

      const rating = Number(row[idx.rating]);
      if (!rating || rating < 1 || rating > 5) continue;

      reviews.push({
        id: idx.id >= 0 ? String(row[idx.id] || i) : String(i),
        createdAt: idx.created_at >= 0 ? String(row[idx.created_at] || "") : "",
        name: idx.name >= 0 ? String(row[idx.name] || "").trim() : "Customer",
        rating: rating,
        route: idx.route >= 0 ? String(row[idx.route] || "").trim() : "",
        comment: idx.comment >= 0 ? String(row[idx.comment] || "").trim() : "",
      });
    }

    reviews.reverse(); // Newest first

    const totalCount = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const averageRating = totalCount > 0 ? Math.round((sum / totalCount) * 10) / 10 : 0;

    return jsonResponse({
      ok: true,
      reviews: reviews,
      averageRating: averageRating,
      totalCount: totalCount,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const body = JSON.parse(raw);

    // Honeypot check (blocks simple spam bots)
    if (body.website && String(body.website).trim() !== "") {
      return jsonResponse({ ok: true });
    }

    const name = String(body.name || "").trim().slice(0, 80);
    const rating = Number(body.rating);
    const route = String(body.route || "").trim().slice(0, 80);
    const comment = String(body.comment || "").trim().slice(0, 1000);

    if (!name) {
      return jsonResponse({ ok: false, error: "Name is required." });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return jsonResponse({ ok: false, error: "Rating must be between 1 and 5." });
    }
    if (!comment) {
      return jsonResponse({ ok: false, error: "Comment is required." });
    }

    const sheet = getReviewsSheet();
    const id = Utilities.getUuid().slice(0, 8);
    const createdAt = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");

    // New reviews start as "pending" so admin can approve them in Google Sheets.
    // Change "pending" to "approved" if you want reviews to appear immediately without moderation.
    sheet.appendRow([id, createdAt, name, rating, route, comment, "pending"]);

    return jsonResponse({ ok: true, id: id });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
