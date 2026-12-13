"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { universities } from "@/data/universities";
import { mergeTableRows } from "@/data/updates";

const CATEGORIES = [
  { key: "versity", label: "ভার্সিটি" },
  { key: "medical", label: "মেডিকেল" },
  { key: "engineering", label: "ইঞ্জিনিয়ারিং" },
];

// ভার্সিটি / ইঞ্জিনিয়ারিং ট্যাবের সাব-ক্যাটাগরি বার: প্রথমে "সব", তারপর প্রতিটি ভার্সিটির শর্ট নাম।
// ids = updates.js এর universityId; নতুন ভার্সিটি যোগ করলে এখানেও যোগ করো।
const SUB_CATEGORIES = {
  versity: [
    { key: "all", label: "সব" },
    { key: "du", label: "DU", ids: ["du"] },
    { key: "ru", label: "RU", ids: ["ru"] },
    { key: "cu", label: "CU", ids: ["cu"] },
    { key: "ku_a", label: "KU (A)", ids: ["ku_a"] },
    { key: "ku_b", label: "KU (B)", ids: ["ku_b"] },
    { key: "jnu", label: "JnU", ids: ["jnu"] },
    { key: "cou", label: "CoU", ids: ["cou"] },
    { key: "ju_a", label: "JU (A)", ids: ["ju_a"] },
    { key: "ju_d", label: "JU (D)", ids: ["ju_d"] },
    { key: "gst", label: "GST", ids: ["gst"] },
    { key: "agri", label: "Agri", ids: ["krishi"] },
    { key: "bup", label: "BUP", ids: ["bup"] },
  ],
  engineering: [
    { key: "all", label: "সব" },
    { key: "buet", label: "BUET", ids: ["buet"] },
    { key: "kuet", label: "KUET", ids: ["kuet"] },
    { key: "cuet", label: "CUET", ids: ["cuet"] },
    { key: "ruet", label: "RUET", ids: ["ruet"] },
    { key: "sust", label: "SUST", ids: ["sust"] },
    { key: "hstu_a", label: "HSTU (A)", ids: ["hstu_a"] },
    { key: "hstu_b", label: "HSTU (B)", ids: ["hstu_b"] },
    { key: "mist", label: "MIST", ids: ["mist"] },
    { key: "butex", label: "BUTex", ids: ["butex"] },
    { key: "iut", label: "IUT", ids: ["iut"] },
  ],
};

// Hand-curated extra search terms per universityId, keyed the same way as
// updates.js/universities.js. These cover the English full names / common
// Banglish spellings that don't otherwise appear anywhere in the Bangla
// data (e.g. "du"'s own fullName is Bangla-only, so "Dhaka University"
// wouldn't match without this). Keep this in sync whenever a new
// university is added to updates.js.
const EXTRA_ALIASES = {
  du: "dhaka university dhaka bishwabiddyalay dhaka bissho bidyaloy",
  ru: "rajshahi university rajshahi bishwabiddyalay",
  jnu: "jagannath university jagannath bishwabiddyalay",
  cu: "chittagong university chattogram university chattogram bishwabiddyalay",
  bup: "bangladesh university of professionals",
  krishi:
    "krishi guccho krishi gutcho agriculture cluster agricultural university sher e bangla agricultural university shekrishi",
  mist: "military institute of science and technology",
  kuet: "khulna university of engineering and technology",
  ruet: "rajshahi university of engineering and technology",
  sust: "shahjalal university of science and technology",
  hstu_a: "hajee mohammad danesh science and technology university hstu",
  buet: "bangladesh university of engineering and technology",
  butex: "bangladesh textile university bangladesh university of textiles",
  medical: "medical mbbs government medical college dental college dhaka medical",
  afmc: "afmc amc armed forces medical college army medical college navy medical college chattogram",
};

// Generic words added to every update so a search like "exam date",
// "abedon suru" (Banglish) or "আবেদন শেষ" (Bangla) works regardless of
// which university it's paired with. These never narrow results on their
// own beyond what's already shown in a card — every update already
// contains its own exam date / circular / application dates — they only
// exist so those words don't fail to match when combined with a
// university name.
const GENERIC_KEYWORDS =
  "exam date porikkha pariksha tarikh schedule somoysuchi সময়সূচি সময় সূচি circular sarkular সার্কুলার বিজ্ঞপ্তি notice application start end abedon adebon suru sesh আবেদন শুরু শেষ admission bhorti ভর্তি update আপডেট result folafol ফলাফল";

function normalize(str) {
  return (str || "")
    .toLowerCase()
    .replace(/[()'"।,.\-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wordsOf(str) {
  const n = normalize(str);
  return n ? n.split(" ") : [];
}

// Builds one big normalized "haystack" of words per update: its own
// fields (title/dates/schedule), the matching university's short + full
// name from universities.js, the hand-curated aliases above, and the
// generic keyword list.
function buildSearchWords(update) {
  const uni = universities?.[update.universityId];
  const parts = [
    update.universityId,
    update.universityName,
    uni?.name,
    uni?.fullName,
    EXTRA_ALIASES[update.universityId] || "",
    update.title,
    update.applicationStart,
    update.applicationEnd,
    ...(update.schedule || []).flatMap((row) => [row.unit, row.date, row.time]),
    ...(update.extraTables || []).filter((t) => !t.detailOnly).flatMap((t) => [t.title, ...t.rows.flat()]),
    ...(update.notes || []),
    GENERIC_KEYWORDS,
  ];
  return wordsOf(parts.filter(Boolean).join(" "));
}

// A query word matches a haystack word if they're equal, or (for longer
// words) one is a prefix of the other, so partial typing like "dhak"
// still works. 2-letter codes (du/ru/cu/...) require an EXACT word match
// — otherwise "RU" would also match "RUET"'s own id, and a stray 1-letter
// word from a schedule row (e.g. "B" from "A ও B ইউনিট") would let short
// queries match everything.
function matchesQuery(haystackWords, query) {
  const qWords = wordsOf(query);
  if (qWords.length === 0) return true;
  return qWords.every((qw) => {
    if (qw.length <= 2) {
      return haystackWords.includes(qw);
    }
    return haystackWords.some(
      (hw) => hw === qw || hw.startsWith(qw) || (hw.length >= 3 && qw.startsWith(hw))
    );
  });
}

// একটা আপডেটে একাধিক PDF বাটন দেখানোর জন্য — sourcePdfs ([{ label, href }])
// থাকলে সেটা, না থাকলে আগের মতো একটা sourcePdf।
function pdfLinks(u) {
  if (u.sourcePdfs && u.sourcePdfs.length > 0) return u.sourcePdfs;
  if (u.sourcePdf) return [{ label: "সার্কুলার (PDF) দেখো", href: u.sourcePdf }];
  return [];
}

export default function UpdatesFilterList({ updates, inlineNews = null }) {
  const [activeCategory, setActiveCategory] = useState("versity");
  const [subCategory, setSubCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [openSources, setOpenSources] = useState({});
  // প্রথম টেবিল (সময়সূচি) ও প্রথম extraTable ছাড়া বাকি টেবিল ফোল্ডেড থাকে;
  // টাইটেলে ক্লিক করলে নিচে টেবিল খোলে/বন্ধ হয়।
  const [openTables, setOpenTables] = useState({});
  const [hoverTable, setHoverTable] = useState(null);
  const [fullImage, setFullImage] = useState(null);

  // Full-screen notice viewer: lock page scroll + Esc to close.
  useEffect(() => {
    if (!fullImage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setFullImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullImage]);

  const searchIndex = useMemo(
    () => updates.map((u) => ({ update: u, words: buildSearchWords(u) })),
    [updates]
  );

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;

  const filtered = useMemo(() => {
    if (isSearching) {
      return searchIndex
        .filter(({ words }) => matchesQuery(words, trimmedQuery))
        .map(({ update }) => update);
    }
    const inCat = updates.filter((u) => u.category === activeCategory);
    const subs = SUB_CATEGORIES[activeCategory];
    if (!subs || subCategory === "all") return inCat;
    const sub = subs.find((x) => x.key === subCategory);
    if (!sub || !sub.ids) return inCat;
    return inCat.filter((u) => sub.ids.includes(u.universityId));
  }, [searchIndex, updates, isSearching, trimmedQuery, activeCategory, subCategory]);

  function handleSearchSubmit(e) {
    e.preventDefault();
  }

  return (
    <>
      <form
        className="updates-search-wrap"
        onSubmit={handleSearchSubmit}
        style={{ maxWidth: 480, margin: "0 auto 22px" }}
      >
        <div className="search-box">
          <svg
            className="search-box-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#999"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="ভার্সিটির নাম লিখে খুঁজো — যেমন Dhaka University, DU, RU exam date..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="ভার্সিটি অনুযায়ী আপডেট খুঁজুন"
          />
          <button
            type="submit"
            className="search-icon-btn"
            style={{ background: "#F5C518", color: "#1a1a1a" }}
          >
            খুঁজো
          </button>
        </div>
      </form>

      {!isSearching && (
        <div className="updates-filter-row" role="tablist" aria-label="বিভাগ অনুযায়ী ফিল্টার">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.key}
              className={
                "updates-filter-btn" +
                (activeCategory === cat.key ? " updates-filter-btn-active" : "")
              }
              onClick={() => {
                setActiveCategory(cat.key);
                setSubCategory("all");
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {!isSearching && SUB_CATEGORIES[activeCategory] && (
        <div className="up-subbar" role="group" aria-label="ভার্সিটি অনুযায়ী ফিল্টার">
          {SUB_CATEGORIES[activeCategory].map((sc) => (
            <button
              key={sc.key}
              type="button"
              className={`up-subcat${sc.key === subCategory ? " is-active" : ""}`}
              aria-pressed={sc.key === subCategory}
              onClick={() => setSubCategory(sc.key)}
            >
              {sc.label}
            </button>
          ))}
        </div>
      )}

      <div className="updates-list">
        {filtered.length === 0 && (
          <p className="updates-empty">
            {isSearching
              ? "কোনো আপডেট খুঁজে পাওয়া যায়নি।"
              : "এই মুহূর্তে এই বিভাগে কোনো আপডেট নেই।"}
          </p>
        )}
        {filtered.map((u, idx) => (
          <Fragment key={u.id}>
          <article className="update-card">
            <h2 className="update-title">{u.title}</h2>
            <p className="update-uni">
              <Link href={`/university/${u.universityId}`} className="about-link">
                {u.universityName}
              </Link>
            </p>
            <p className="update-app-dates">
              <strong>আবেদন শুরু:</strong> {u.applicationStart}
              {"  "}
              <strong>আবেদন শেষ:</strong> {u.applicationEnd}
            </p>
            <div className="update-table-wrap">
              <table className="update-table">
                <thead>
                  <tr>
                    <th>ইউনিট</th>
                    <th>পরীক্ষার তারিখ</th>
                    {u.schedule.some((r) => r.time) && <th>সময়</th>}
                  </tr>
                </thead>
                <tbody>
                  {u.schedule.map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? "row-white" : "row-grey"}>
                      <td>{row.unit}</td>
                      <td className={row.tentative ? "tentative-date" : undefined}>
                        {row.date}
                      </td>
                      {u.schedule.some((r) => r.time) && <td>{row.time || "—"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(u.extraTables || []).filter((t) => !t.detailOnly).map((t, ti) => {
              const tableKey = `${u.id}-${ti}`;
              // u.foldExtraTables: true হলে প্রথম extraTable-ও ফোল্ডেড থাকে (শুধু সময়সূচির টেবিল খোলা)।
              const collapsible = u.foldExtraTables ? true : ti >= 1;
              const isOpen = !collapsible || !!openTables[tableKey];
              return (
                <div key={ti}>
                  {collapsible ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenTables((prev) => ({ ...prev, [tableKey]: !prev[tableKey] }))
                      }
                      onMouseEnter={() => setHoverTable(tableKey)}
                      onMouseLeave={() => setHoverTable(null)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        width: "100%",
                        textAlign: "left",
                        cursor: "pointer",
                        margin: "14px 0 0",
                        padding: "11px 14px",
                        border: "1px solid " + (hoverTable === tableKey || isOpen ? "var(--blue)" : "#e2e2e2"),
                        borderRadius: 8,
                        background: hoverTable === tableKey || isOpen ? "#eaf2ff" : "#f5f6f8",
                        color: "var(--black)",
                        font: "inherit",
                        fontFamily: "'SolaimanLipi', 'Nirmala UI', sans-serif",
                        fontWeight: 700,
                        fontSize: 15,
                        transition: "background 0.15s ease, border-color 0.15s ease",
                      }}
                    >
                      <span>{t.title}</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{
                          flexShrink: 0,
                          transform: isOpen ? "rotate(180deg)" : "none",
                          transition: "transform 0.2s ease",
                        }}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                  ) : (
                    <h3 style={{ fontFamily: "'SolaimanLipi', 'Nirmala UI', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--black)", margin: "20px 0 8px" }}>
                      {t.title}
                    </h3>
                  )}
                  {isOpen && (
                    <div className="update-table-wrap" style={collapsible ? { marginTop: 8 } : undefined}>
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
                  )}
                </div>
              );
            })}
            {(u.notes || []).length > 0 && (() => {
              // u.foldNotes: true হলে "গুরুত্বপূর্ণ তথ্য" ফোল্ডেড থাকে; টাইটেলে ক্লিক করলে খোলে/বন্ধ হয়।
              const notesKey = `${u.id}-notes`;
              const isOpen = !u.foldNotes || !!openTables[notesKey];
              return (
                <div>
                  {u.foldNotes ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenTables((prev) => ({ ...prev, [notesKey]: !prev[notesKey] }))
                      }
                      onMouseEnter={() => setHoverTable(notesKey)}
                      onMouseLeave={() => setHoverTable(null)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        width: "100%",
                        textAlign: "left",
                        cursor: "pointer",
                        margin: "14px 0 0",
                        padding: "11px 14px",
                        border: "1px solid " + (hoverTable === notesKey || isOpen ? "var(--blue)" : "#e2e2e2"),
                        borderRadius: 8,
                        background: hoverTable === notesKey || isOpen ? "#eaf2ff" : "#f5f6f8",
                        color: "var(--black)",
                        font: "inherit",
                        fontFamily: "'SolaimanLipi', 'Nirmala UI', sans-serif",
                        fontWeight: 700,
                        fontSize: 15,
                        transition: "background 0.15s ease, border-color 0.15s ease",
                      }}
                    >
                      <span>গুরুত্বপূর্ণ তথ্য</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{
                          flexShrink: 0,
                          transform: isOpen ? "rotate(180deg)" : "none",
                          transition: "transform 0.2s ease",
                        }}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                  ) : (
                    <h3 style={{ fontFamily: "'SolaimanLipi', 'Nirmala UI', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--black)", margin: "20px 0 8px" }}>
                      গুরুত্বপূর্ণ তথ্য
                    </h3>
                  )}
                  {isOpen && (
                    <ul style={{ margin: u.foldNotes ? "10px 0 0" : 0, paddingLeft: 20, fontSize: 14, color: "#333", lineHeight: 1.7 }}>
                      {u.notes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })()}
            {pdfLinks(u).length > 0 && (
              <div
                style={{
                  maxWidth: 380,
                  margin: "16px auto 0",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {pdfLinks(u).map((pdf) => (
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
                      width: "100%",
                      textAlign: "center",
                      padding: "10px 14px",
                      border: "1.5px solid var(--green-dark)",
                      borderRadius: 8,
                      background: "var(--green-dark)",
                      color: "#fff",
                      textDecoration: "none",
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                      <path d="M14 3v5h5M9 13h6M9 17h6" />
                    </svg>
                    {pdf.label}
                  </a>
                ))}
              </div>
            )}
            {u.sourceImage && (
              <div style={{ maxWidth: 380, margin: "16px auto 0" }}>
                <button
                  type="button"
                  aria-expanded={!!openSources[u.id]}
                  onClick={() =>
                    setOpenSources((prev) => ({ ...prev, [u.id]: !prev[u.id] }))
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    width: "100%",
                    textAlign: "center",
                    cursor: "pointer",
                    padding: "10px 14px",
                    border: "1px solid #e2e2e2",
                    borderRadius: 8,
                    background: "#f5f6f8",
                    color: "inherit",
                    font: "inherit",
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 4l7.07 17 2.51-7.39L21 11.07z" />
                  </svg>
                  View exam date source
                </button>
                {openSources[u.id] && (
                  <div style={{ marginTop: 10 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={u.sourceImage}
                      alt={`${u.universityName} — ভর্তি পরীক্ষার তারিখের নোটিশ`}
                      loading="lazy"
                      onClick={() =>
                        setFullImage({
                          src: u.sourceImage,
                          alt: `${u.universityName} — ভর্তি পরীক্ষার তারিখের নোটিশ`,
                        })
                      }
                      style={{
                        display: "block",
                        width: "100%",
                        height: "auto",
                        cursor: "zoom-in",
                        borderRadius: 6,
                        border: "1px solid #e2e2e2",
                        background: "#fff",
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </article>
          {idx === 0 && inlineNews}
          </Fragment>
        ))}
      </div>

      {fullImage && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "#000",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "calc(env(safe-area-inset-top, 0px) + 10px) 14px 10px",
              background: "#111",
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => setFullImage(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
                padding: "8px 14px",
                border: "1px solid #555",
                borderRadius: 8,
                background: "#222",
                color: "#fff",
                font: "inherit",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          </div>
          <div
            style={{
              flex: 1,
              overflow: "auto",
              WebkitOverflowScrolling: "touch",
              touchAction: "pan-x pan-y pinch-zoom",
              display: "flex",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fullImage.src}
              alt={fullImage.alt}
              style={{
                display: "block",
                width: "100%",
                maxWidth: 1100,
                height: "auto",
                margin: "auto",
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
