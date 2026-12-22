"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { SUBJECTS, questions } from "@/data/jnuModelTest1";

const MARK = 0.75, NEG = 0.25, TIME = 3600;
const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const total = (keys) => keys.reduce((s, k) => s + questions[k].length, 0);

export default function ExamRunner() {
  const [optional, setOptional] = useState("");
  const [first, setFirst] = useState(""); // কোন বিষয় দিয়ে শুরু করবে
  const [current, setCurrent] = useState(""); // খালি = এখনো শুরু হয়নি
  const [done, setDone] = useState([]);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [endAt, setEndAt] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [filter, setFilter] = useState("all"); // রেজাল্টে কোন প্রশ্নগুলো দেখাবে

  const mine = ["physics", "chemistry", optional].filter(Boolean);

  useEffect(() => {
    if (!endAt || finished) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      setLeft(s);
      if (!s) setFinished(true);
    }, 1000);
    return () => clearInterval(t);
  }, [endAt, finished]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [current, finished]);

  const back = <Link className="general-back-btn" href="/">হোমে ফিরে যাও</Link>;

  const card = (key, i, review) => {
    const [q, opts, ans, why] = questions[key][i];
    const id = `${key}-${i}`, picked = answers[id];
    const state = !review ? "" : picked === undefined ? "skipped" : picked === ans ? "right" : "wrong";
    return (
      <div className={`mcq ${state}`} key={id}>
        <div className="mcq-q">
          <span>{bn(i + 1)}. {q}</span>
          <small>{bn(MARK)}</small>
        </div>
        {opts.map((o, n) => (
          <button
            key={o}
            type="button"
            disabled={review || picked !== undefined}
            className={`${picked === n ? "picked" : ""} ${review && n === ans ? "answer" : ""}`}
            onClick={() => setAnswers((a) => ({ ...a, [id]: n }))}
          >
            {["ক", "খ", "গ", "ঘ"][n]}) {o}
          </button>
        ))}
        {review && <p className="mcq-why">সঠিক উত্তর: {opts[ans]}। {why}</p>}
      </div>
    );
  };

  if (!current) {
    const n = total(["physics", "chemistry", optional || "math"]);
    return (
      <>
        {back}
        <h1>JnU A ইউনিট — মডেল টেস্ট ০১</h1>
        <div className="exam-detail">
        <div>
        <h2>পরীক্ষার তথ্য</h2>
        <ul className="exam-info">
          <li>ভার্সিটি স্ট্যান্ডার্ড MCQ পরীক্ষা</li>
          <li>মোট প্রশ্ন {bn(n)}টি, পূর্ণমান {bn(n * MARK)}, সময় ১ ঘণ্টা</li>
          <li>প্রতি সঠিক উত্তরে {bn(MARK)}, প্রতি ভুলে {bn(NEG)} কাটা</li>
          <li>একবার অপশন বাছলে আর বদলানো যাবে না; শেষ করা বিষয়ে ফেরা যাবে না</li>
          <li>মাঝপথে বের হলে কিছুই সেভ হবে না, প্রথম থেকে শুরু করতে হবে</li>
          <li>আসল ভর্তি পরীক্ষায় এখান থেকে কোনো প্রশ্ন কমন আসবে না; এটা শুধু অনুশীলনের জন্য</li>
        </ul>
        </div>
        <div className="exam-side">
        <fieldset className="exam-pick">
          <legend>কোন কোন বিষয়ে পরীক্ষা দেবে?</legend>
          {["physics", "chemistry"].map((k) => (
            <label key={k}><input type="checkbox" checked disabled /> {SUBJECTS[k]} (আবশ্যিক)</label>
          ))}
          {["math", "biology"].map((k) => (
            <label key={k}>
              <input type="radio" name="opt" checked={optional === k} onChange={() => setOptional(k)} /> {SUBJECTS[k]}
            </label>
          ))}
        </fieldset>
        {optional && (
          <fieldset className="exam-pick">
            <legend>কোন বিষয় আগে দাগাবে?</legend>
            {mine.map((k) => (
              <label key={k}>
                <input type="radio" name="first" checked={first === k} onChange={() => setFirst(k)} /> {SUBJECTS[k]}
              </label>
            ))}
          </fieldset>
        )}
        <button type="button" className="exam-main-btn" disabled={!optional || !mine.includes(first)} onClick={() => { setEndAt(Date.now() + TIME * 1000); setCurrent(first); }}>
          মডেল টেস্ট দাও
        </button>
        </div>
        </div>
      </>
    );
  }

  if (finished) {
    let right = 0, wrong = 0;
    mine.forEach((k) => questions[k].forEach((q, i) => {
      const p = answers[`${k}-${i}`];
      if (p === q[2]) right++;
      else if (p !== undefined) wrong++;
    }));
    const boxes = [
      ["সঠিক", right, "right"], ["ভুল", wrong, "wrong"], ["স্কিপ", total(mine) - right - wrong, "skipped"],
      ["কাটা গেছে", wrong * NEG, "wrong"], ["নেট নম্বর", right * MARK - wrong * NEG, "all"],
    ];
    const matches = (k, i) => {
      const p = answers[`${k}-${i}`];
      const state = p === undefined ? "skipped" : p === questions[k][i][2] ? "right" : "wrong";
      return filter === "all" || filter === state;
    };
    const shown = mine
      .map((k) => [k, questions[k].map((_, i) => i).filter((i) => matches(k, i))])
      .filter(([, list]) => list.length);
    return (
      <>
        {back}
        <h1>তোমার রেজাল্ট</h1>
        <div className="result-boxes">
          {boxes.map(([label, v, type]) => (
            <button type="button" key={label} aria-pressed={filter === type} onClick={() => setFilter(filter === type ? "all" : type)}>
              <strong>{bn(v)}</strong><span>{label}</span>
            </button>
          ))}
        </div>
        {!shown.length && <p>এই ভাগে কোনো প্রশ্ন নেই।</p>}
        {shown.map(([k, list]) => (
          <section key={k}>
            <h2>{SUBJECTS[k]}</h2>
            {list.map((i) => card(k, i, true))}
          </section>
        ))}
        <p>সাজেশন, আপডেট ও অ্যানালাইসিস পেতে যুক্ত হও</p>
        <div className="social-row">
          <a className="social-bar fb" href="https://www.facebook.com/admissioninfo26" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24"><path d="M16.75,9H13.5V7a1,1,0,0,1,1-1h2V3H14a4,4,0,0,0-4,4V9H8v3h2v9h3.5V12H16Z" /></svg>
            Facebook পেজ
          </a>
          <a className="social-bar tg" href="https://t.me/admissioninfo26" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24"><path d="M2 11.5 21 4l-3 16-6-4.5-3 3v-5l8-7-10 6z" /></svg>
            Telegram চ্যানেল
          </a>
        </div>
      </>
    );
  }

  const rest = mine.filter((k) => k !== current && !done.includes(k));
  const go = (k) => { setDone([...done, current]); setCurrent(k); };
  return (
    <>
      {back}
      <div className="exam-bar">
        <strong>{SUBJECTS[current]}</strong>
        <span>বাকি সময় {bn(Math.floor(left / 60))}:{bn(String(left % 60).padStart(2, "0"))}</span>
      </div>
      {questions[current].map((_, i) => card(current, i, false))}
      <div className="next-row">
        {rest.map((k, i) => (
          <Fragment key={k}>
            {i > 0 && <span>বা</span>}
            <button type="button" className="exam-main-btn" onClick={() => go(k)}>{SUBJECTS[k]} শুরু করো</button>
          </Fragment>
        ))}
      </div>
      {!rest.length && (
        <button type="button" className="exam-main-btn" onClick={() => setFinished(true)}>সাবমিট করো</button>
      )}
    </>
  );
}
