"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import "@/styles/chat-bubble.css";

// tawk.to লাইভ চ্যাট + নিজস্ব ড্র্যাগযোগ্য বাবল।
// tawk.to-র ডিফল্ট বাবল লুকিয়ে রাখা হয়; এই বাবলে ক্লিক করলে চ্যাট খোলে, টেনে যেকোনো জায়গায় সরানো যায়।
// শুধু ওয়েবসাইটে ব্যবহার হয় (layout.js-এ !IS_APP শাখায়) — Android অ্যাপে নয়।
const POS_KEY = "chatBubblePos";
const DRAG_THRESHOLD = 5; // এর কম নড়লে ক্লিক ধরা হবে

function clampPos(x, y, el) {
  const w = el ? el.offsetWidth : 60;
  const h = el ? el.offsetHeight : 60;
  return {
    x: Math.min(Math.max(0, x), Math.max(0, window.innerWidth - w)),
    y: Math.min(Math.max(0, y), Math.max(0, window.innerHeight - h)),
  };
}

export default function ChatBubble() {
  const btnRef = useRef(null);
  const drag = useRef({ active: false, moved: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const justDragged = useRef(false);
  // null = CSS-এর ডিফল্ট জায়গা (নিচের ডান কোণ)
  const [pos, setPos] = useState(null);

  // আগে যেখানে রেখেছিল সেই জায়গা মনে রাখা + স্ক্রিন ছোট/বড় হলে ভেতরে রাখা
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
      if (saved && typeof saved.x === "number" && typeof saved.y === "number") {
        setPos(clampPos(saved.x, saved.y, btnRef.current));
      }
    } catch (e) {}

    const onResize = () => setPos((p) => (p ? clampPos(p.x, p.y, btnRef.current) : p));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onPointerDown = (e) => {
    const r = btnRef.current.getBoundingClientRect();
    drag.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top };
    btnRef.current.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) > DRAG_THRESHOLD) d.moved = true;
    if (d.moved) setPos(clampPos(d.ox + dx, d.oy + dy, btnRef.current));
  };

  const onPointerUp = () => {
    const d = drag.current;
    d.active = false;
    if (d.moved) {
      // টানার পরের "click" ইভেন্টটা যেন চ্যাট না খোলে
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 0);
      setPos((p) => {
        try {
          if (p) localStorage.setItem(POS_KEY, JSON.stringify(p));
        } catch (e) {}
        return p;
      });
    }
  };

  // onClick রাখা হয়েছে যাতে কিবোর্ডের Enter/Space-এও চ্যাট খোলে
  const onClick = () => {
    if (justDragged.current) return;
    const api = window.Tawk_API;
    if (api && api.showWidget) {
      api.showWidget();
      api.maximize();
    }
  };

  return (
    <>
      <Script id="tawk-to" strategy="afterInteractive">
        {`
          var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
          Tawk_API.onLoad = function () { Tawk_API.hideWidget(); };
          Tawk_API.onChatMinimized = function () { Tawk_API.hideWidget(); };
          (function () {
            var s1 = document.createElement("script"), s0 = document.getElementsByTagName("script")[0];
            s1.async = true;
            s1.src = 'https://embed.tawk.to/6b0c33e91983a53d03e945ac/1k8jqlj1k';
            s1.charset = 'UTF-8';
            s1.setAttribute('crossorigin', '*');
            s0.parentNode.insertBefore(s1, s0);
          })();
        `}
      </Script>

      <button
        ref={btnRef}
        type="button"
        className={`chat-bubble${pos ? " is-placed" : ""}`}
        style={pos ? { left: pos.x, top: pos.y } : undefined}
        aria-label="চ্যাট খুলুন"
        title="চ্যাট করুন (টেনে সরানো যাবে)"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
          <path d="M12 3C6.48 3 2 6.92 2 11.75c0 2.48 1.18 4.72 3.08 6.31L4 21.5l3.9-1.77c1.28.4 2.67.62 4.1.62 5.52 0 10-3.92 10-8.6S17.52 3 12 3z" />
        </svg>
      </button>
    </>
  );
}
