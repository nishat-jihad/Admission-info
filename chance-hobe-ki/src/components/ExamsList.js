"use client";

import { useState } from "react";
import Link from "next/link";
import { exams, EXAM_CATEGORIES } from "@/data/exams";

export default function ExamsList() {
  const [active, setActive] = useState("All");
  const list = active === "All" ? exams : exams.filter((e) => e.category === active);

  return (
    <>
      <div className="np-catbar" role="group" aria-label="ভার্সিটি বাছাই করো">
        {EXAM_CATEGORIES.map((c) => (
          <button key={c} type="button" className={`np-cat${c === active ? " is-active" : ""}`} aria-pressed={c === active} onClick={() => setActive(c)}>
            {c}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="exam-empty" role="status">
          <span className="exam-icon" aria-hidden="true" />
          <p>এই মুহূর্তে কোনো মডেল টেস্ট নেই।</p>
        </div>
      ) : (
        <div className="exam-grid">
          {list.map((e) => (
            <article className="exam-card" key={e.id}>
              <h2>{e.title}</h2>
              <p>{e.subtitle}</p>
              <ul>
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {/* বিস্তারিত পেজ (/exams/[id]) পরের ধাপে বানাতে হবে */}
              <Link href={`/exams/${e.id}`}>মডেল টেস্টের বিস্তারিত</Link>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
