"use client";

import Link from "next/link";
import { useExamsOpen } from "@/lib/examLaunch";

export default function ExamGate({ children }) {
  const open = useExamsOpen();
  if (open === null) return null;
  if (open) return children;
  return (
    <>
      <Link className="general-back-btn" href="/">হোমে ফিরে যাও</Link>
      <p style={{ marginTop: 24, textAlign: "center" }}>মডেল টেস্ট ৩০ ডিসেম্বর থেকে চালু হবে।</p>
    </>
  );
}
