"use client";
import A4Doc from "./A4Doc";
import { fmtTime } from "./AdmitCardView";
import { useLang } from "@/components/LangProvider";

const DAYN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const B = "1px solid #334155";
const th = { border: B, background: "#E5E7EB", color: "#0A4435", padding: "7px 6px", fontSize: 11, textAlign: "center", fontWeight: 700 };
const td = { border: B, padding: "7px 6px", textAlign: "center", fontSize: 12 };

// চৌকো ঘরের পরীক্ষার রুটিন-টেবিল (একটি নোটিশের জন্য)
export function ExamTable({ exam }) {
  const { x, date: dl } = useLang();
  const rows = [...exam.schedule].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const day = (d) => x(DAYN[new Date(d + "T00:00:00Z").getUTCDay()]);
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
      <thead><tr><th style={{ ...th, width: 34 }}>#</th><th style={th}>{x("তারিখ")}</th><th style={th}>{x("বার")}</th><th style={th}>{x("বিষয়")}</th><th style={th}>{x("সময়")}</th></tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} style={{ breakInside: "avoid" }}><td style={td}>{i + 1}</td><td style={td}>{dl(r.date)}</td><td style={td}>{day(r.date)}</td><td style={{ ...td, fontWeight: 700 }}>{x(r.subject)}</td><td style={td}>{fmtTime(r.startTime)} – {fmtTime(r.endTime)}</td></tr>)}</tbody>
    </table>
  );
}

const stripLatin = (s) => String(s ?? "").replace(/[A-Za-z][A-Za-z.'’-]*/g, "").replace(/\s{2,}/g, " ").replace(/\s+([—·-])\s*$/, "").trim();
// পরীক্ষার নোটিশ/রুটিনের A4 নথি (পাবলিক পেজ ও অ্যাডমিন — দুই জায়গায়)
export default function ExamNoticeDoc({ exam, school, back }) {
  const { x, money, date: dl, lang } = useLang();
  const L = (bn, en) => (lang === "en" ? en : bn);
  const nm = lang === "en" ? exam.name : stripLatin(exam.name) || exam.name;
  return (
    <A4Doc school={school} back={back} title={x("পরীক্ষার নোটিশ ও রুটিন")} docTitle={[L("পরীক্ষার নোটিশ ও রুটিন", "Exam Notice and Routine"), nm, `${L("শ্রেণি", "Class")} ${x(exam.class)}${exam.section ? ` ${exam.section}` : ""}`].join(" - ")} code={exam.createdAt ? dl(exam.createdAt.slice(0, 10)) : ""}>
      <p style={{ textAlign: "center", fontSize: 18, fontWeight: 700, color: "#0A4435" }}>{nm}{exam.session ? ` — ${exam.session}` : ""}</p>
      <p style={{ textAlign: "center", marginTop: 2 }}>{x("শ্রেণি")}: <b>{x(exam.class)}</b>{exam.section ? <> · {x("শাখা")}: <b>{exam.section}</b></> : ` · ${x("সব শাখা")}`}</p>
      <ExamTable exam={exam} />
      {exam.fee > 0 && <p style={{ marginTop: 14 }}>{x("পরীক্ষার ফি")}: <b>{money(exam.fee)}</b> — {L("শিক্ষার্থীর অ্যাকাউন্টে লগইন করে অনলাইনে পরিশোধ করা যাবে। ফি অনুমোদনের পর প্রবেশপত্র পাওয়া যাবে।", "pay online by logging in to the student account. The admit card is available once the fee is approved.")}</p>}
      {exam.instructions && <section style={{ marginTop: 14 }}><h3 style={{ fontSize: 12, fontWeight: 700, color: "#9A7623", marginBottom: 4 }}>{x("নির্দেশনা")}</h3><p style={{ whiteSpace: "pre-line" }}>{exam.instructions}</p></section>}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 70, fontSize: 11 }}><span style={{ borderTop: "1px solid #64748b", padding: "3px 28px" }}>{x("প্রধান শিক্ষকের স্বাক্ষর")}</span></div>
    </A4Doc>
  );
}

// সব শ্রেণির পরীক্ষার রুটিন একসাথে — একটিই তালিকা: পরীক্ষা, শ্রেণি, বিষয়, তারিখ, বার, সময়, ফি।
// বাংলা ভাষায় প্রিন্ট হলে ইংরেজি অক্ষরের লেখা (যেমন ইংরেজি নাম) বাদ যায়; কারও নাম (তৈরিকারী) কখনো ছাপা হয় না।
export function AllExamsDoc({ exams, school, back }) {
  const { x, n, money, date: dl, lang } = useLang();
  const clean = (s) => (lang === "en" ? String(s ?? "") : stripLatin(s));
  const day = (d) => x(DAYN[new Date(d + "T00:00:00Z").getUTCDay()]);
  const L = (bn, en) => (lang === "en" ? en : bn);
  const sorted = [...exams].sort((a, b) => String(a.name).localeCompare(String(b.name), "bn") || String(a.class).localeCompare(String(b.class), "bn", { numeric: true }) || String(a.section || "").localeCompare(String(b.section || "")));
  let total = 0;
  const body = sorted.map((e) => {
    const rows = [...(e.schedule || [])].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
    total += rows.length;
    return { e, rows };
  }).filter((g) => g.rows.length);
  const cell = { ...td, fontSize: 11 };
  return (
    <A4Doc school={school} back={back} title={x("সব শ্রেণির পরীক্ষার রুটিন")} docTitle={x("সব শ্রেণির পরীক্ষার রুটিন")} code={L(`মোট ${n(total)} টি বিষয়`, `Total ${total} subjects`)}>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 6 }}>
        <thead><tr>{[["#", 28], [x("পরীক্ষা")], [x("শ্রেণি/শাখা")], [x("বিষয়")], [x("তারিখ")], [x("বার")], [x("সময়")], [x("ফি"), 52]].map(([h, w], i) => <th key={i} style={{ ...th, fontSize: 10.5, width: w }}>{h}</th>)}</tr></thead>
        {body.map(({ e, rows }) => <tbody key={e._id} className="grp">{rows.map((r, i) => (
          <tr key={`${e._id}-${i}`} style={{ breakInside: "avoid" }}>
            {i === 0 && <td style={{ ...cell, fontWeight: 700 }} rowSpan={rows.length}>{(() => { let k = 0; for (const g of body) { if (g.e === e) break; k += g.rows.length; } return n(k + 1); })()}</td>}
            {i === 0 && <td style={{ ...cell, fontWeight: 700, textAlign: "left" }} rowSpan={rows.length}>{clean(e.name)}{e.session ? ` — ${n(e.session)}` : ""}</td>}
            {i === 0 && <td style={cell} rowSpan={rows.length}>{x(e.class)}{e.section ? ` (${clean(e.section) || e.section})` : ` — ${x("সব শাখা")}`}</td>}
            <td style={{ ...cell, fontWeight: 700, textAlign: "left" }}>{x(clean(r.subject) || r.subject)}</td>
            <td style={cell}>{dl(r.date)}</td><td style={cell}>{day(r.date)}</td>
            <td style={cell}>{fmtTime(r.startTime)} – {fmtTime(r.endTime)}</td>
            {i === 0 && <td style={cell} rowSpan={rows.length}>{e.fee > 0 ? money(e.fee) : "—"}</td>}
          </tr>))}</tbody>)}
      </table>
      <div className="keep" style={{ display: "flex", justifyContent: "flex-end", marginTop: 40, fontSize: 11 }}><span style={{ borderTop: "1px solid #64748b", padding: "3px 28px" }}>{x("প্রধান শিক্ষকের স্বাক্ষর")}</span></div>
    </A4Doc>
  );
}
