import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { universities } from "@/data/universities";
import { updates, mergeTableRows, universityPdfs } from "@/data/updates";
import UniversitySidebar from "@/components/UniversitySidebar";
import EligibilityCalculator from "@/components/EligibilityCalculator";
import DetailFoldTable from "@/components/DetailFoldTable";

export function generateStaticParams() {
  return Object.keys(universities).map((slug) => ({ slug }));
}

export function generateMetadata({ params }) {
  const uni = universities[params.slug];
  if (!uni) return {};
  const examDate = updates.find((u) => u.universityId === params.slug);
  const title = `${uni.name} Admission Requirement ও ভর্তি যোগ্যতা ২০২৬-২৭`;
  const description = `${uni.fullName || uni.name}-এর admission requirements, আসনসংখ্যা (${uni.seats || ""})${
    examDate ? `, ২০২৬-২৭ সেশনের ভর্তি পরীক্ষার তারিখ` : ""
  } এবং তোমার SSC-HSC GPA দিয়ে ${uni.name} এ চান্স হবে কিনা তা যাচাই করো — ${uni.name} eligibility checker।`;
  const url = `/university/${params.slug}`;
  return {
    title,
    description,
    keywords: [
      `${uni.name} eligibility checker`,
      `${uni.name} admission requirement`,
      `${uni.name} requirement 2026-27`,
      `${uni.name} ভর্তি যোগ্যতা`,
      `${uni.name} admission exam date 2026-27`,
      `${uni.name} exam date 2026-27`,
      `${uni.name} circular ${uni.circularYear || "2026"}`,
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "bn_BD",
      siteName: "Admission Info",
      title,
      description,
      url,
      images: uni.photo ? [{ url: uni.photo }] : undefined,
    },
  };
}

// universities.js-এর কোনো টেক্সটে একাধিক লাইন (\n দিয়ে আলাদা) থাকলে সেটা
// ফাঁকা জায়গা রেখে পয়েন্ট আকারে দেখানো হয়; এক লাইন হলে আগের মতোই সাধারণ লেখা।
function PointText({ text, as = "p" }) {
  const lines = String(text).split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length <= 1) {
    return as === "p" ? <p>{text}</p> : <>{text}</>;
  }
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
      {lines.map((line, i) => (
        <li key={i} style={{ lineHeight: 1.8 }}>
          {line}
        </li>
      ))}
    </ul>
  );
}

function Photo({ uni }) {
  if (!uni.photo) {
    return (
      <div className="uni-hero-badge" style={{ background: uni.color }}>
        {uni.name}
      </div>
    );
  }
  return (
    <Image
      className="uni-hero-photo"
      src={uni.photo}
      alt={`${uni.name} campus`}
      width={220}
      height={140}
      sizes="(max-width: 640px) 100vw, 220px"
    />
  );
}

function HeroGallery({ uni }) {
  const count = uni.galleryPhotos.length;
  return (
    <div
      className="uni-hero-gallery"
      style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}
    >
      {uni.galleryPhotos.map((src, i) => (
        <Image
          key={i}
          src={src}
          alt={`${uni.name} campus ${i + 1}`}
          width={600}
          height={360}
          sizes="(max-width: 640px) 34vw, 400px"
        />
      ))}
    </div>
  );
}

function HeroText({ uni }) {
  return (
    <div className="uni-hero-text">
      <h1>{uni.name}</h1>
      {uni.website ? (
        <a className="website" href={uni.website} target="_blank" rel="noopener noreferrer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.7 4 6.1 4 9s-1.5 6.3-4 9c-2.5-2.7-4-6.1-4-9s1.5-6.3 4-9z" />
          </svg>
          {uni.website.replace("https://", "")}
        </a>
      ) : (
        <div style={{ color: "#777", fontSize: 14 }}>{uni.fullName || ""}</div>
      )}
    </div>
  );
}

export default function UniversityDetailPage({ params }) {
  const uni = universities[params.slug];
  if (!uni) notFound();

  const maxCount = uni.subjects ? Math.max(...uni.subjects.map((s) => s.count)) : 0;
  const rawExamDate = updates.find((u) => u.universityId === params.slug);
  // বিস্তারিত পেজে শুধু ওই পেজের ইউনিটের তথ্য দেখানোর জন্য (যেমন CU-এর পেজ শুধু A ইউনিটের):
  //   detailSchedule / detailNotes — থাকলে পেজে সেটা দেখায়, না থাকলে schedule / notes।
  //   extraTables-এর কোনো টেবিলে hideOnDetail: true থাকলে সেটা শুধু /updates-এ দেখায়।
  const examDate = rawExamDate
    ? {
        ...rawExamDate,
        schedule: rawExamDate.detailSchedule || rawExamDate.schedule,
        notes: rawExamDate.detailNotes || rawExamDate.notes,
        extraTables: (rawExamDate.extraTables || []).filter((t) => !t.hideOnDetail),
      }
    : undefined;

  const pdfs = universityPdfs(params.slug);

  const SITE = "https://admissioninfo.vercel.app";
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "হোম", item: SITE },
      { "@type": "ListItem", position: 2, name: uni.name, item: `${SITE}/university/${params.slug}` },
    ],
  };

  return (
    <div className="layout uni-detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }}
      />
      <UniversitySidebar activeId={params.slug} />

      <main className="content">
        <Link className="back-link" href="/">
          <svg viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          হোমে ফিরে যান
        </Link>

        {uni.galleryPhotos && uni.galleryPhotos.length > 0 ? (
          <>
            <HeroGallery uni={uni} />
            <div className="uni-hero uni-hero-no-photo">
              <HeroText uni={uni} />
            </div>
          </>
        ) : (
          <div className="uni-hero">
            <Photo uni={uni} />
            <HeroText uni={uni} />
          </div>
        )}

        <div className="info-grid">
          <div className="info-card">
            <div className="label">মোট আসন</div>
            <div className="value">{uni.seats}</div>
          </div>
          <div className="info-card">
            <div className="label">পরীক্ষার সময়</div>
            <div className="value">{uni.examTime}</div>
          </div>
          <div className="info-card">
            <div className="label">পরীক্ষার ধরন</div>
            <div className="value">{uni.examType}</div>
          </div>
        </div>

        {uni.calcAllowed === false && (
          <div className="calc-note not-allowed">এই পরীক্ষায় ক্যালকুলেটর ব্যবহার করা যাবে না।</div>
        )}
        {uni.calcAllowed === true && (
          <div className="calc-note allowed">
            এই পরীক্ষায় ক্যালকুলেটর ব্যবহার করা যাবে।
            {params.slug === "cu" && " (১০০ এমএস)"}
          </div>
        )}

        {uni.subjects && (
          <>
            <section className="block">
              <h2>
                {uni.subjectsHeading || "বিষয়ভিত্তিক প্রশ্ন বণ্টন"}
                {uni.circularYear && (
                  <span className="circular-tag"> ({uni.circularYear} সালের সার্কুলার অনুযায়ী)</span>
                )}
              </h2>
              <div className="subject-bars">
                {uni.subjects.map((s) => (
                  <div className="subject-bar-row" key={s.name}>
                    <div className="name">{s.name}</div>
                    <div className="subject-bar-track">
                      <div
                        className="subject-bar-fill"
                        style={{
                          width: `${Math.round((s.count / maxCount) * 100)}%`,
                          background: uni.color,
                        }}
                      />
                    </div>
                    <div className="num">
                      {s.count} {s.unit || "টি"}
                    </div>
                  </div>
                ))}
              </div>
            </section>
            {uni.subjectsNote && (
              <div className="placeholder-note">
                <PointText text={uni.subjectsNote} as="inline" />
              </div>
            )}
          </>
        )}

        {uni.memberUniversities && uni.memberUniversities.length > 0 && (
          <section className="block">
            <h2>অন্তর্ভুক্ত বিশ্ববিদ্যালয়সমূহ ({uni.memberUniversities.length}টি)</h2>
            <div className="member-uni-grid">
              {uni.memberUniversities.map((name) => (
                <div className="member-uni-chip" style={{ color: uni.color }} key={name}>
                  {name}
                </div>
              ))}
            </div>
          </section>
        )}

        {uni.resultFormula && (
          <section className="block">
            <h2>ফলাফল নির্ণয় পদ্ধতি</h2>
            <PointText text={uni.resultFormula} />
          </section>
        )}

        <section className="block">
          <h2>আবেদনের যোগ্যতা</h2>
          {uni.eligibilityText ? (
            <PointText text={uni.eligibilityText} />
          ) : (
            <div className="placeholder-note">
              এই ভার্সিটির বিস্তারিত যোগ্যতার তথ্য শীঘ্রই যুক্ত হবে। নিচের ক্যালকুলেটরে
              একটি আনুমানিক শর্ত দেওয়া আছে — আসল ভর্তি বিজ্ঞপ্তি দেখে নিশ্চিত হয়ে নাও।
            </div>
          )}
        </section>

        {examDate && (
          <section className="block">
            <h2>{uni.name} ভর্তি পরীক্ষার তারিখ (২০২৬-২৭ সেশন)</h2>
            <p>
              আবেদন শুরু: <strong>{examDate.applicationStart}</strong> — আবেদন শেষ:{" "}
              <strong>{examDate.applicationEnd}</strong>
            </p>
            <div className="update-table-wrap" style={{ marginTop: 12 }}>
              <table className="update-table">
                <thead>
                  <tr>
                    <th>ইউনিট</th>
                    <th>পরীক্ষার তারিখ</th>
                    {examDate.schedule.some((r) => r.time) && <th>সময়</th>}
                  </tr>
                </thead>
                <tbody>
                  {examDate.schedule.map((row, i) => (
                    <tr key={row.unit} className={i % 2 === 0 ? "row-white" : "row-grey"}>
                      <td>{row.unit}</td>
                      <td>
                        {row.date}
                        {row.tentative ? " (সম্ভাব্য)" : ""}
                      </td>
                      {examDate.schedule.some((r) => r.time) && <td>{row.time || "—"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(examDate.extraTables || []).map((t, ti) => {
              const table = (
                <div className="update-table-wrap" style={{ marginTop: 12 }}>
                  <table className="update-table">
                    <thead>
                      <tr>
                        {t.headers.map((h, hi) => (
                          <th key={hi}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {mergeTableRows(t.rows).map((row, ri) => (
                        <tr key={ri} className={row.stripe}>
                          {row.cells.map((c, ci) =>
                            c.span === 0 ? null : (
                              <td
                                key={ci}
                                rowSpan={c.span > 1 ? c.span : undefined}
                                style={c.span > 1 ? { verticalAlign: "middle" } : undefined}
                              >
                                {c.cell}
                              </td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
              // t.foldOnDetail: true হলে টেবিল শুরুতে বন্ধ থাকে; ক্লিক করলে খোলে।
              if (t.foldOnDetail) {
                return (
                  <DetailFoldTable key={ti} title={t.title}>
                    {table}
                  </DetailFoldTable>
                );
              }
              return (
                <div key={ti}>
                  <h3 style={{ fontFamily: "'SolaimanLipi', 'Nirmala UI', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--black)", margin: "20px 0 8px" }}>
                    {t.title}
                  </h3>
                  {table}
                </div>
              );
            })}
            {(examDate.notes || []).length > 0 && (() => {
              const list = (
                <ul style={{ margin: examDate.foldNotes ? "8px 0 0" : 0, paddingLeft: 20, fontSize: 14, color: "#333", lineHeight: 1.7 }}>
                  {examDate.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              );
              // examDate.foldNotes: true হলে "গুরুত্বপূর্ণ তথ্য" শুরুতে বন্ধ থাকে; ক্লিক করলে খোলে।
              if (examDate.foldNotes) {
                return <DetailFoldTable title="গুরুত্বপূর্ণ তথ্য">{list}</DetailFoldTable>;
              }
              return (
                <div>
                  <h3 style={{ fontFamily: "'SolaimanLipi', 'Nirmala UI', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--black)", margin: "20px 0 8px" }}>
                    গুরুত্বপূর্ণ তথ্য
                  </h3>
                  {list}
                </div>
              );
            })()}
            <Link className="back-link back-link-pill" href="/updates">
              সব ভার্সিটির আপডেট দেখুন →
            </Link>
          </section>
        )}

        {pdfs.length > 0 && (
          <section className="block" id="documents">
            <h2>{uni.name} — ভর্তি সংক্রান্ত PDF</h2>
            <p>সার্কুলার, ভর্তি নির্দেশিকা ও অন্যান্য অফিসিয়াল ফাইল এখান থেকে দেখতে পারবে।</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 420, marginTop: 12 }}>
              {pdfs.map((pdf) => (
                <a
                  key={pdf.href}
                  href={pdf.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "10px 14px",
                    border: "1.5px solid var(--green-dark)",
                    borderRadius: 8,
                    background: "var(--green-dark)",
                    color: "#fff",
                    textDecoration: "none",
                    fontWeight: 700,
                    fontSize: 14,
                    textAlign: "center",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5M9 13h6M9 17h6" />
                  </svg>
                  {pdf.label}
                </a>
              ))}
            </div>
          </section>
        )}

        {uni.calcNote && <div className="placeholder-note calc-pre-note" style={{ marginTop: 28, marginBottom: 24 }}>{uni.calcNote}</div>}

        <EligibilityCalculator id={params.slug} uni={uni} />
      </main>
    </div>
  );
}
