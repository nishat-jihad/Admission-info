import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ExamGate from "@/components/ExamGate";
import ExamsList from "@/components/ExamsList";
import "@/styles/news.css";
import "@/styles/exams.css";

export const metadata = {
  title: "Practise Model Test",
  description: "ভার্সিটি ও মেডিকেল ভর্তি পরীক্ষার আগে MCQ মডেল টেস্ট।",
  alternates: { canonical: "/exams" },
};

export default function ExamsPage() {
  return (
    <>
      <Navbar />
      <main className="news-page news-portal exams-page">
        <ExamGate>
          <Link className="general-back-btn" href="/">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            হোমে ফিরে যাও
          </Link>

          <header className="news-portal-head exams-header">
            <h1 className="news-portal-title">
              <span className="exam-icon" aria-hidden="true" />
              Practise Model Test
            </h1>
            <p className="news-portal-lead">সামনের ভার্সিটির ভর্তি পরীক্ষার আগে একটা সাধারণ মডেল টেস্ট দিয়ে নাও।</p>
          </header>

          <div className="exams-notice">
            <p>আমরা শুধু ভার্সিটি ও মেডিকেল স্ট্যান্ডার্ডের <strong>MCQ</strong> পরীক্ষা নিই।</p>
            <p>অনেক ভার্সিটিতে লিখিত পরীক্ষা আছে, কিন্তু আমরা কোনো লিখিত পরীক্ষার আয়োজন করিনি।</p>
            <p>ইঞ্জিনিয়ারিং ভার্সিটিগুলোর জন্য আপাতত কোনো আয়োজন নেই।</p>
          </div>

          <ExamsList />
        </ExamGate>
      </main>
      <Footer />
    </>
  );
}
