import { universities } from "@/data/universities";

/**
 * Checks whether a given set of subject GPAs meets a university's
 * admission-eligibility rules. `vals` is a map of field -> GPA number,
 * using the same field keys as universities[id].fields (ssc, hsc, phy, ...).
 */
export function checkEligibility(uniId, vals, opts = {}) {
  const c = universities[uniId].calc;
  const combined = (vals.ssc || 0) + (vals.hsc || 0);

  if (uniId === "buet") {
    return (
      (vals.ssc || 0) >= c.minSsc &&
      (vals.hsc || 0) >= c.minHsc &&
      (vals.phy || 0) >= c.minSubject &&
      (vals.chem || 0) >= c.minSubject &&
      (vals.hm || 0) >= c.minSubject
    );
  }

  if (uniId === "butex") {
    const net = (vals.hm || 0) + (vals.phy || 0) + (vals.chem || 0) + (vals.eng || 0);
    return (
      (vals.ssc || 0) >= c.minSsc &&
      (vals.hsc || 0) >= c.minHsc &&
      (vals.hm || 0) >= c.minSubject &&
      (vals.phy || 0) >= c.minSubject &&
      (vals.chem || 0) >= c.minSubject &&
      (vals.eng || 0) >= c.minSubject &&
      net >= c.minNet
    );
  }

  if (uniId === "mist") {
    // ২০২৬-২৭: SSC-তে (৪র্থ বিষয় ব্যতীত) ন্যূনতম ৪.০০; HSC-তে উচ্চতর গণিত, পদার্থ ও রসায়ন —
    // প্রতিটিতে ন্যূনতম ৩.৫০ এবং তিন বিষয়ে মোট ১২.০০ (ইংরেজি ও HSC-র মোট GPA-র আলাদা শর্ত নেই)।
    const net = (vals.phy || 0) + (vals.chem || 0) + (vals.math || 0);
    return (
      (vals.ssc || 0) >= c.minSsc &&
      (vals.phy || 0) >= c.minSubject &&
      (vals.chem || 0) >= c.minSubject &&
      (vals.math || 0) >= c.minSubject &&
      net >= c.minNet
    );
  }

  if (uniId === "ruet") {
    // ২০২৬-২৭: SSC-তে ন্যূনতম ৪.০০; HSC-তে উচ্চতর গণিত, পদার্থ ও রসায়ন — প্রতিটিতে ন্যূনতম ৪.০০
    // এবং তিন বিষয়ে মোট ১৩.০০ (HSC-র মোট GPA-র আলাদা শর্ত নেই)।
    const net = (vals.hm || 0) + (vals.phy || 0) + (vals.chem || 0);
    return (
      (vals.ssc || 0) >= c.minSsc &&
      (vals.hm || 0) >= c.minSubject &&
      (vals.phy || 0) >= c.minSubject &&
      (vals.chem || 0) >= c.minSubject &&
      net >= c.minNet
    );
  }

  if (uniId === "kuet") {
    // ২০২৬ সার্কুলার: SSC-তে ন্যূনতম জিপিএ ৪.০০; HSC-তে গণিত + পদার্থ + রসায়ন + ইংরেজি,
    // এই চার বিষয়ে মোট জিপিএ ন্যূনতম ১৬ (আলাদা করে প্রতি বিষয়ে ন্যূনতম শর্ত নেই)।
    const net = (vals.hm || 0) + (vals.phy || 0) + (vals.chem || 0) + (vals.eng || 0);
    return (vals.ssc || 0) >= c.minSsc && net >= c.minNet;
  }

  if (uniId === "cuet") {
    const net = (vals.hm || 0) + (vals.phy || 0) + (vals.chem || 0);
    return (
      (vals.ssc || 0) >= c.minSsc &&
      (vals.hsc || 0) >= c.minHsc &&
      net >= c.minNet &&
      (vals.eng || 0) >= c.minEng
    );
  }

  if (uniId === "medical") {
    // ২০২৬-২৭ বিজ্ঞপ্তি: SSC+HSC মোট GPA ন্যূনতম ৮.৫০ ও HSC জীববিজ্ঞানে ৩.৫০;
    // পশ্চাৎপদ জনগোষ্ঠীর জন্য যথাক্রমে ৮.০০ ও ৩.০০। আলাদা করে SSC/HSC-র ন্যূনতম GPA নেই।
    const minCombined = opts.backward ? c.backwardMinCombined : c.minCombined;
    const minBio = opts.backward ? c.backwardMinBio : c.minBio;
    return combined >= minCombined && (vals.bio || 0) >= minBio;
  }

  if (uniId === "afmc") {
    return (
      (vals.ssc || 0) >= c.minSsc &&
      (vals.hsc || 0) >= c.minHsc &&
      (vals.bio || 0) >= c.minBio &&
      combined >= c.minCombined
    );
  }

  if (uniId === "gst") {
    // ২০২৬-২৭: ইউনিটভেদে আলাদা শর্ত (না দিলে A ইউনিট)
    const u = c.units[opts.unit || "A"];
    return (vals.ssc || 0) >= u.minSsc && (vals.hsc || 0) >= u.minHsc && combined >= u.minCombined;
  }

  // Generic path: du, jnu, ju_a, ju_d, mist, cou, ku_a, ku_b, bup, gst, krishi
  // — enforce whichever min fields this uni's calc object defines.
  let ok = true;
  if (c.minSsc !== undefined) ok = ok && (vals.ssc || 0) >= c.minSsc;
  if (c.minHsc !== undefined) ok = ok && (vals.hsc || 0) >= c.minHsc;
  if (c.minBio !== undefined) ok = ok && (vals.bio || 0) >= c.minBio;
  if (c.minHm !== undefined) ok = ok && (vals.hm || 0) >= c.minHm;
  if (c.minHmBio !== undefined) ok = ok && (vals.hmbio || 0) >= c.minHmBio;
  if (c.minPhy !== undefined) ok = ok && (vals.phy || 0) >= c.minPhy;
  if (c.minChem !== undefined) ok = ok && (vals.chem || 0) >= c.minChem;
  if (c.minEng !== undefined) ok = ok && (vals.eng || 0) >= c.minEng;
  if (c.minCombined !== undefined) ok = ok && combined >= c.minCombined;
  return ok;
}
