"use client";

import { useEffect, useState } from "react";

// বাংলাদেশ সময় ৩০ ডিসেম্বর ২০২৬, রাত ১২:০০ থেকে Exams চালু
const OPEN_AT = Date.parse("2026-12-30T00:00:00+06:00");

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
