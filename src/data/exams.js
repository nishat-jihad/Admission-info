// মডেল টেস্টের তালিকা। এখন খালি, তাই /exams পেজে "কোনো মডেল টেস্ট নেই" দেখায়।
// category নিচের EXAM_CATEGORIES-এর একটার সাথে হুবহু মিলতে হবে।
export const EXAM_CATEGORIES = ["All", "DU", "RU", "JnU", "CU", "JU", "CoU", "KU", "SUST", "BUP", "HSTU", "GST", "Agri", "Medical"];

export const exams = [
  {
    id: "jnu-a-1",
    category: "JnU",
    title: "JnU A ইউনিট — মডেল টেস্ট ০১",
    subtitle: "ভার্সিটি স্ট্যান্ডার্ড MCQ",
    points: ["সময়: ১ ঘণ্টা", "প্রতি প্রশ্ন ০.৭৫, ভুলে ০.২৫ কাটা", "যতবার ইচ্ছা দেওয়া যাবে", "র‍্যাংকিং নেই"],
  },
  // {
  //   id: "jnu-a-1",
  //   category: "JnU",
  //   title: "JnU A ইউনিট — মডেল টেস্ট ১",
  //   subtitle: "বিজ্ঞান ইউনিটের মানবণ্টন অনুযায়ী",
  //   points: ["সময়: ১ ঘণ্টা", "MCQ: ৯৬টি, মোট ৭২ নম্বর", "দেওয়া যাবে: ১ বার", "র‍্যাংকিং: দেখা যাবে"],
  // },
];
