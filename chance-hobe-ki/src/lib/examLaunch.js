"use client";

import { useEffect, useState } from "react";

// বাংলাদেশ সময় ২৫ ডিসেম্বর ২০২৬, দুপুর ১২:০০ থেকে Exams চালু (তারিখ বদলালে নিচের দুই লাইনই বদলাও)
const OPEN_AT = Date.parse("2026-12-25T12:00:00+06:00");
export const OPEN_LABEL = "২৫ ডিসেম্বর দুপুর ১২টা";

// null = এখনো যাচাই হয়নি, false = বন্ধ, true = চালু
export function useExamsOpen() {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    const wait = OPEN_AT - Date.now();
    setOpen(wait <= 0);
    if (wait <= 0) return;
    const t = setTimeout(() => setOpen(true), wait);
    return () => clearTimeout(t);
  }, []);
  return open;
}
