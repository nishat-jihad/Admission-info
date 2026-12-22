"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { exams, EXAM_CATEGORIES } from "@/data/exams";
import { universities } from "@/data/universities";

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
        <div className="cards-grid exam-grid">
          {list.map((e) => {
            const uni = universities[e.category === "Agri" ? "krishi" : e.category.toLowerCase()];
            return (
              <article className="uni-card" key={e.id}>
                <div className="uni-photo" style={{ background: `linear-gradient(135deg, ${uni?.color || "#333"}, #101010)` }}>
                  {uni?.photo && <Image src={uni.photo} alt={`${uni.name} campus`} fill sizes="(max-width: 640px) 100vw, 340px" />}
                </div>
                <h2 className="uni-name-badge">{e.title}</h2>
                <ul className="uni-reqs">
                  {[e.subtitle, ...e.points].map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="uni-actions">
                  <Link href={`/exams/${e.id}`} className="btn-details">
                    মডেল টেস্টের বিস্তারিত
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
