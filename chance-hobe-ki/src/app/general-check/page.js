"use client";

import Link from "next/link";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { runGeneralCheck } from "@/lib/generalCheck";

const SUBJECT_FIELDS = [
  { key: "phy", label: "Physics" },
  { key: "chem", label: "Chemistry" },
  { key: "hm", label: "Higher Math" },
  { key: "bio", label: "Biology" },
  { key: "eng", label: "English" },
];

const toBn = (n) => Number(n).toLocaleString("bn-BD");

const SECTIONS = [
  { key: "versity", title: "ভার্সিটি", sub: "সাধারণ ও গুচ্ছ বিশ্ববিদ্যালয়ের আবেদনযোগ্যতা" },
  { key: "engineering", title: "ইঞ্জিনিয়ারিং", sub: "প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়ের আবেদনযোগ্যতা" },
  { key: "medical", title: "মেডিকেল", sub: "মেডিকেল ও ডেন্টাল ভর্তির আবেদনযোগ্যতা" },
];

// প্রতিটি ভার্সিটির আলাদা বক্স: নাম, নামের নিচে আন্ডারলাইন লিংক, ডানে যোগ্য/যোগ্য নয় ব্যাজ
function UniResultCard({ u }) {
  return (
    <article className={`gc-card ${u.status}`}>
      <div className="gc-card-top">
        <div className="gc-card-info">
          <h4 className="gc-card-name">{u.name}</h4>
          {u.fullName && <div className="gc-card-full">{u.fullName}</div>}
          <Link href={`/university/${u.id}`} className="gc-card-link">
            বিস্তারিত দেখো
          </Link>
        </div>
        {u.status === "yes" && <span className="gc-badge yes">যোগ্য</span>}
        {u.status === "no" && <span className="gc-badge no">যোগ্য নয়</span>}
      </div>

      {u.status === "no" && (
        <ul className="gc-reasons">
          {u.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function ResultSection({ title, sub, items }) {
  return (
    <section className="gc-section">
      <h3 className="gc-section-title">{title}</h3>
      <p className="gc-section-sub">{sub}</p>
      <div className="gc-card-list">
        {items.map((u) => (
          <UniResultCard u={u} key={u.id} />
        ))}
      </div>
    </section>
  );
}

export default function GeneralCheckPage() {
  const [ssc, setSsc] = useState("");
  const [hsc, setHsc] = useState("");
  const [subjects, setSubjects] = useState({ phy: "", chem: "", hm: "", bio: "", eng: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("yes"); // "yes" = যোগ্য, "no" = যোগ্য নয়

  // GPA বাস্তবে কখনো 5 এর বেশি হয় না, তাই টাইপ করার সময়ই 5 এর বেশি হলে আটকে দেওয়া হচ্ছে
  function handleGpaChange(setter, raw) {
    if (raw !== "") {
      const num = parseFloat(raw);
      if (!isNaN(num) && num > 5) {
        raw = "5";
      }
    }
    setter(raw);
  }

  // ফিল্ড থেকে বের হওয়ার সময় 1 এর কম হলে 1 এ ঠিক করে দেওয়া হচ্ছে (GPA এর সর্বনিম্ন মান 1)
  function handleGpaBlur(value, setter) {
    if (value === "") return;
    const num = parseFloat(value);
    if (!isNaN(num) && num < 1) {
      setter("1");
    }
  }

  function setSubject(key, raw) {
    handleGpaChange((v) => setSubjects((prev) => ({ ...prev, [key]: v })), raw);
  }

  function handleCheck() {
    const sscVal = parseFloat(ssc);
    const hscVal = parseFloat(hsc);
    if (isNaN(sscVal) || isNaN(hscVal)) {
      setError("আগে SSC আর HSC দুটোর GPA বসাও।");
      setResult(null);
      return;
    }
    setError("");

    // খালি রাখা বিষয়ের GPA বাদ যাবে (undefined) — এগুলো লাগলে ফলাফলে "বিষয়ের GPA দাও" দেখাবে
    const subjectVals = {};
    SUBJECT_FIELDS.forEach(({ key }) => {
      const n = parseFloat(subjects[key]);
      if (!isNaN(n)) subjectVals[key] = n;
    });

    setTab("yes");
    setResult(runGeneralCheck({ ssc: sscVal, hsc: hscVal, subjects: subjectVals }));
  }

  const unknownNames = result
    ? [...result.versity, ...result.engineering, ...result.medical]
        .filter((u) => u.status === "unknown")
        .map((u) => u.name)
    : [];
  const visibleSections = result
    ? SECTIONS.map((sec) => ({
        ...sec,
        items: result[sec.key].filter((u) => u.status === tab),
      })).filter((sec) => sec.items.length > 0)
    : [];

  return (
    <>
      <Navbar />
      <section className="general-page open">
        <div className="general-page-inner general-check-page-inner">
          <Link className="general-back-btn" href="/">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            হোমে ফিরে যাও
          </Link>

          <div className="general-page-header">
            <h2 className="general-page-title">সব ভার্সিটি এক নজরে দেখো</h2>
            <p className="general-page-sub">নিচে GPA বসাও — ফলাফল সাথে সাথে নিচে দেখতে পাবে</p>
          </div>

          <div className="general-check-layout">
            <div className="general-check-main">
              <div className="general-card general-check-card">
                <div className="general-fields">
                  <div className="field">
                    <label>SSC GPA</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max="5"
                      placeholder="যেমন: 5.00"
                      value={ssc}
                      onChange={(e) => handleGpaChange(setSsc, e.target.value)}
                      onBlur={() => handleGpaBlur(ssc, setSsc)}
                    />
                  </div>
                  <div className="field">
                    <label>HSC GPA</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max="5"
                      placeholder="যেমন: 5.00"
                      value={hsc}
                      onChange={(e) => handleGpaChange(setHsc, e.target.value)}
                      onBlur={() => handleGpaBlur(hsc, setHsc)}
                    />
                  </div>
                </div>

                <div className="gc-subject-title">HSC-র বিষয়ভিত্তিক GPA</div>
                <div className="gc-subject-grid">
                  {SUBJECT_FIELDS.map(({ key, label }) => (
                    <div className="field" key={key}>
                      <label>{label}</label>
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        max="5"
                        placeholder="GPA"
                        value={subjects[key]}
                        onChange={(e) => setSubject(key, e.target.value)}
                        onBlur={() =>
                          handleGpaBlur(subjects[key], (v) =>
                            setSubjects((prev) => ({ ...prev, [key]: v }))
                          )
                        }
                      />
                    </div>
                  ))}
                </div>

                {error && <div className="gc-error">{error}</div>}

                <button className="check-btn wide" onClick={handleCheck}>
                  দেখাও
                </button>
              </div>

              {result && (
                <div className="gc-results">
                  <div className="gc-score-box">
                    <div className="gc-score-text">
                      <div className="gc-score-title">তোমার SSC + HSC মোট GPA</div>
                      <div className="gc-score-sub">১০.০০-এর মধ্যে</div>
                    </div>
                    <div className="gc-score-num">
                      {(parseFloat(ssc) + parseFloat(hsc)).toLocaleString("bn-BD", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>

                  <div className="gc-tabs">
                    <button
                      type="button"
                      className={`gc-tab yes${tab === "yes" ? " active" : ""}`}
                      aria-pressed={tab === "yes"}
                      onClick={() => setTab("yes")}
                    >
                      <span className="gc-tab-num">{toBn(result.yesCount)}</span>
                      <span className="gc-tab-label">টা জায়গায় যোগ্য</span>
                    </button>
                    <button
                      type="button"
                      className={`gc-tab no${tab === "no" ? " active" : ""}`}
                      aria-pressed={tab === "no"}
                      onClick={() => setTab("no")}
                    >
                      <span className="gc-tab-num">{toBn(result.noCount)}</span>
                      <span className="gc-tab-label">টা জায়গায় যোগ্য নয়</span>
                    </button>
                  </div>

                  {!result.hasSubjects && (
                    <div className="gc-note">
                      <strong>নোট:</strong> তুমি শুধু SSC আর HSC-র GPA দিয়েছ, তাই ইঞ্জিনিয়ারিং ও
                      মেডিকেলের ফলাফল দেখানো হয়নি। বাকি বিষয়ের (Physics, Chemistry, Higher Math,
                      Biology, English) GPA বসালে তখনই ইঞ্জিনিয়ারিং ও মেডিকেল দেখাবে।
                    </div>
                  )}

                  {unknownNames.length > 0 && (
                    <div className="gc-unknown-note">
                      {unknownNames.join(", ")} — এগুলোর জন্য বিষয়ভিত্তিক GPA লাগবে, তাই আপাতত যোগ্য বা
                      যোগ্য নয় কোনোটাতেই গোনা হয়নি। উপরে বিষয়ের GPA বসালে বলে দেওয়া যাবে।
                    </div>
                  )}

                  {visibleSections.map((sec) => (
                    <ResultSection key={sec.key} title={sec.title} sub={sec.sub} items={sec.items} />
                  ))}
                  {visibleSections.length === 0 && (
                    <div className="gc-empty">
                      {tab === "yes" ? "কোথাও যোগ্য হওনি।" : "সবগুলোতেই যোগ্য — কোথাও বাদ পড়োনি।"}
                    </div>
                  )}
                </div>
              )}

            </div>

            <aside className="general-check-about">
              <div className="general-about-title">About Universitys</div>
              <p>
                বাংলাদেশে প্রতি বছর HSC/সমমান পাস করা শিক্ষার্থীর সংখ্যা লাখের বেশি, অথচ
                সরকারি বিশ্ববিদ্যালয়গুলোতে মোট আসনসংখ্যা তুলনামূলকভাবে অনেক কম — তাই
                পাবলিক ভার্সিটি ভর্তি পরীক্ষা প্রতি বছরই বেশ প্রতিযোগিতামূলক থাকে।
              </p>
              <p>
                বিশ্ববিদ্যালয়ভেদে আসনসংখ্যা অনেক তারতম্য হয় — কোনোটায় কয়েকশ, আবার কোনোটায়
                (যেমন DU, RU, CU) হাজারের বেশি। বড় গুচ্ছ পরীক্ষাগুলোতে (GST, কৃষি গুচ্ছ)
                একসাথে অনেকগুলো বিশ্ববিদ্যালয়ের আসন থাকায় প্রতি আসনে প্রতিযোগীর সংখ্যা
                তুলনামূলক কম থাকে।
              </p>
              <p>
                তুলনামূলক কম GPA নিয়েও আবেদনযোগ্যতা পাওয়া যায় এমন কয়েকটা ভার্সিটির উদাহরণ:
              </p>
              <ul>
                <li>SUST — SSC+HSC মোট GPA ৬.০০ হলেই আবেদন করা যায় (প্রতিটিতে ন্যূনতম ৩.০০)</li>
                <li>Comilla University — মোট GPA ৫.৫০ (B/C ইউনিট, মানবিক/ব্যবসায় শিক্ষা); A ইউনিট (বিজ্ঞান) ৬.৫০</li>
                <li>GST গুচ্ছ (২৩টি বিশ্ববিদ্যালয়) — A ইউনিট (বিজ্ঞান) মোট GPA ৬.৫০; B/C ইউনিট ৬.০০</li>
                <li>Jagannath University — মোট GPA ৭.৫০</li>
                <li>HSTU — SSC ও HSC প্রতিটিতে ৩.২৫ সহ মোট GPA ৭.০০ (A ও B ইউনিট)</li>
              </ul>
              <p>
                তবে শুধু আবেদনযোগ্যতা পূরণ হওয়া মানেই চান্স পাওয়া নিশ্চিত না — আসনসংখ্যা,
                প্রতিযোগীর সংখ্যা ও ভর্তি পরীক্ষার প্রস্তুতির উপর আসল ফলাফল নির্ভর করে।
              </p>
            </aside>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
