import { universities } from "@/data/universities";
import { checkEligibility } from "@/lib/eligibility";
import { engineeringUniIds, medicalUniIds } from "@/data/generalCriteria";

/**
 * General Check পেজের লজিক।
 * প্রতিটি ভার্সিটির আসল শর্ত আসে universities[id].calc থেকে (checkEligibility দিয়ে),
 * কোনো আলাদা কপি রাখা হয়নি — তাই ভার্সিটির পেজ আর এই পেজ সবসময় একই শর্ত দেখাবে।
 *
 * ফলাফল তিন রকম:
 *   "yes"     — দেওয়া GPA দিয়ে নিশ্চিতভাবে আবেদন করা যাবে
 *   "no"      — যে বিষয়ের GPA খালি আছে সেগুলোতে ৫.০০ ধরলেও যোগ্যতা পূরণ হয় না
 *   "unknown" — বিষয়ভিত্তিক GPA না দিলে বলা সম্ভব না
 *
 * সব শর্তই "GPA যত বেশি তত ভালো" ধরনের, তাই খালি ঘর ০ ধরলে (সবচেয়ে খারাপ) পাস করলে
 * নিশ্চিত "yes", আর ৫ ধরলে (সবচেয়ে ভালো) ফেল করলে নিশ্চিত "no"; মাঝখানে "unknown"।
 *
 * শুধু SSC ও HSC দেওয়া হলে (কোনো বিষয়ের GPA না দিলে) ইঞ্জিনিয়ারিং ও মেডিকেলের ফলাফল
 * দেখানো হয় না — `hasSubjects: false` ফেরত আসে এবং ওই দুই তালিকা খালি থাকে।
 */

// CU-এর শর্ত: উচ্চতর গণিত/জীববিজ্ঞানের যেকোনো একটিতে ন্যূনতম ৩.৫০ (ভার্সিটির eligibilityText অনুযায়ী)
const EXTRA_RULES = {
  cu: (v) => Math.max(v.hm || 0, v.bio || 0) >= 3.5,
};

// মেডিকেল কলাম: শুধু MBBS আর AFMC
const DISPLAY_NAMES = {
  medical: "MBBS",
  afmc: "AFMC",
};

const SUBJECT_KEYS = ["phy", "chem", "hm", "bio", "eng"];

const SUBJECT_BN = {
  phy: "পদার্থবিজ্ঞান",
  chem: "রসায়ন",
  hm: "উচ্চতর গণিত",
  bio: "জীববিজ্ঞান",
  eng: "ইংরেজি",
};

const fmt = (n) =>
  Number(n).toLocaleString("bn-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function fillValues(vals) {
  const pess = { ...vals };
  const opt = { ...vals };
  SUBJECT_KEYS.forEach((k) => {
    if (vals[k] === undefined) {
      pess[k] = 0;
      opt[k] = 5;
    }
  });
  // MIST-এর ক্যালকুলেটর "math" কী ব্যবহার করে — এটাও HSC-র গণিত (উচ্চতর গণিত)
  pess.math = pess.hm;
  opt.math = opt.hm;
  return { pess, opt };
}

function evaluate(id, vals) {
  const { pess, opt } = fillValues(vals);

  const extra = EXTRA_RULES[id];
  const passWith = (v) => checkEligibility(id, v) && (!extra || extra(v));

  if (passWith(pess)) return "yes";
  if (!passWith(opt)) return "no";
  return "unknown";
}

/**
 * ভার্সিটির প্রতিটি শর্তকে একটা করে "check" হিসেবে সাজায় (eligibility.js-এর সাথে মেলানো)।
 * have = ব্যবহারকারীর মান (খালি বিষয়ে ৫ ধরা হয়), keys = কোন বিষয়গুলো জড়িত।
 */
function buildChecks(id, v) {
  const c = universities[id].calc;
  const checks = [];

  const add = (label, have, need, keys = []) => {
    if (need === undefined) return;
    checks.push({ label, have, need, keys });
  };
  const subj = (k, need) => add(`HSC ${SUBJECT_BN[k]}-এ`, v[k], need, [k]);
  const net = (keys, need, label) => {
    const have = keys.reduce((s, k) => s + (v[k] || 0), 0);
    add(label, have, need, keys);
  };
  const names = (keys) => keys.map((k) => SUBJECT_BN[k]).join(", ");
  const combined = (need) => add("SSC + HSC মোট GPA", (v.ssc || 0) + (v.hsc || 0), need);

  switch (id) {
    case "buet":
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      ["phy", "chem", "hm"].forEach((k) => subj(k, c.minSubject));
      break;
    case "butex": {
      const keys = ["hm", "phy", "chem", "eng"];
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      keys.forEach((k) => subj(k, c.minSubject));
      net(keys, c.minNet, `${names(keys)} — চার বিষয়ের মোট GPA`);
      break;
    }
    case "mist": {
      const keys = ["phy", "chem", "hm", "eng"];
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      keys.forEach((k) => subj(k, c.minSubject));
      net(keys, c.minNet, `${names(keys)} — চার বিষয়ের মোট GPA`);
      break;
    }
    case "ruet": {
      const keys = ["hm", "phy", "chem"];
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      keys.forEach((k) => subj(k, c.minSubject));
      net(keys, c.minNet, `${names(keys)} — তিন বিষয়ের মোট GPA`);
      break;
    }
    case "kuet": {
      const keys = ["hm", "phy", "chem", "eng"];
      add("SSC GPA", v.ssc, c.minSsc);
      net(keys, c.minNet, `${names(keys)} — চার বিষয়ের মোট GPA`);
      break;
    }
    case "cuet": {
      const keys = ["hm", "phy", "chem"];
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      net(keys, c.minNet, `${names(keys)} — তিন বিষয়ের মোট GPA`);
      subj("eng", c.minEng);
      break;
    }
    case "medical":
      combined(c.minCombined);
      subj("bio", c.minBio);
      break;
    case "afmc":
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      subj("bio", c.minBio);
      combined(c.minCombined);
      break;
    default:
      add("SSC GPA", v.ssc, c.minSsc);
      add("HSC GPA", v.hsc, c.minHsc);
      subj("bio", c.minBio);
      subj("hm", c.minHm);
      subj("phy", c.minPhy);
      subj("chem", c.minChem);
      subj("eng", c.minEng);
      combined(c.minCombined);
  }

  if (id === "cu") {
    add("HSC উচ্চতর গণিত বা জীববিজ্ঞানের যেকোনো একটিতে", Math.max(v.hm || 0, v.bio || 0), 3.5, ["hm", "bio"]);
  }
  return checks;
}

// "যোগ্য নয়" হলে কেন যোগ্য নয় — শর্ত ধরে ধরে বাংলায়
function failReasons(id, vals) {
  const { opt } = fillValues(vals);
  const reasons = buildChecks(id, opt)
    .filter((ch) => !(ch.have >= ch.need))
    .map((ch) => {
      const assumed = ch.keys.some((k) => vals[k] === undefined);
      const tail = assumed ? `বাকি বিষয়ে ৫.০০ ধরলেও ${fmt(ch.have)}` : `তোমার ${fmt(ch.have)}`;
      return `${ch.label} ন্যূনতম ${fmt(ch.need)} লাগবে (${tail})`;
    });
  return reasons.length ? reasons : ["আবেদনের ন্যূনতম যোগ্যতার শর্ত পূরণ হয়নি।"];
}

// "unknown" হলে কোন কোন বিষয়ের GPA লাগবে
function neededSubjects(id, vals) {
  const { opt } = fillValues(vals);
  const keys = new Set();
  buildChecks(id, opt).forEach((ch) =>
    ch.keys.forEach((k) => {
      if (vals[k] === undefined) keys.add(k);
    })
  );
  return [...keys].map((k) => SUBJECT_BN[k]);
}

export function runGeneralCheck({ ssc, hsc, subjects }) {
  const vals = { ssc, hsc };
  Object.entries(subjects).forEach(([k, v]) => {
    if (v !== undefined && !isNaN(v)) vals[k] = v;
  });

  const hasSubjects = SUBJECT_KEYS.some((k) => vals[k] !== undefined);

  const build = (ids) =>
    ids
      .filter((id) => universities[id])
      .map((id) => {
        const status = evaluate(id, vals);
        return {
          id,
          name: DISPLAY_NAMES[id] || universities[id].name,
          fullName: universities[id].fullName || "",
          status,
          reasons: status === "no" ? failReasons(id, vals) : [],
          needs: status === "unknown" ? neededSubjects(id, vals) : [],
        };
      });

  // শুধু SSC+HSC দিলে ইঞ্জিনিয়ারিং ও মেডিকেল দেখানো হবে না
  const engineering = hasSubjects ? build(engineeringUniIds) : [];
  const medical = hasSubjects ? build(medicalUniIds) : [];
  const versity = build(
    Object.keys(universities).filter(
      (id) => !engineeringUniIds.includes(id) && !medicalUniIds.includes(id)
    )
  );

  const all = [...versity, ...engineering, ...medical];
  return {
    hasSubjects,
    versity,
    engineering,
    medical,
    yesCount: all.filter((u) => u.status === "yes").length,
    noCount: all.filter((u) => u.status === "no").length,
    unknownCount: all.filter((u) => u.status === "unknown").length,
  };
}
