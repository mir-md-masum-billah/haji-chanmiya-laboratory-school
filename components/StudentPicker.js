"use client";
import { useEffect, useState } from "react";
import { api } from "./CrudPage";
import { useLang } from "./LangProvider";

// শ্রেণি বাছাই → ওই শ্রেণির সব সক্রিয় শিক্ষার্থীর নাম একসাথে আসে → শিক্ষার্থী বাছাই।
// নামের পাশে বকেয়া দেখায় (fees.read না থাকলে বা ৫০০+ বকেয়া ইনভয়েস থাকলে দেখায় না — তখন শিক্ষার্থী বাছাইয়ের পর সঠিক বকেয়া আসে)।
// onChange(studentId) — শ্রেণি বদলালে "" পাঠায়।
export default function StudentPicker({ classes, value, onChange, showDue = true }) {
  const { x, n, money } = useLang();
  const [cls, setCls] = useState("");
  const [list, setList] = useState([]); const [dues, setDues] = useState(null);
  const [loading, setLoading] = useState(false); const [err, setErr] = useState("");

  useEffect(() => {
    if (!cls) { setList([]); setDues(null); return; }
    let live = true; setLoading(true); setErr("");
    (async () => {
      const q = encodeURIComponent(cls);
      const [s, d] = await Promise.all([
        api("GET", `/api/students?class=${q}&active=true&limit=1000`),
        showDue ? api("GET", `/api/invoices?class=${q}&outstanding=true&limit=500`) : Promise.resolve(null),
      ]);
      if (!live) return;
      setList(s.ok ? s.d.items : []); if (!s.ok) setErr(s.d.error || x("লোড করা যায়নি"));
      if (d?.ok && d.d.total <= 500) { const m = {}; d.d.items.forEach((i) => { m[i.student._id] = (m[i.student._id] || 0) + i.due; }); setDues(m); } else setDues(null);
      setLoading(false);
    })();
    return () => { live = false; };
  }, [cls, showDue]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = (s) => `${n(s.roll)}. ${s.name}${s.section ? ` (${s.section})` : ""} · ${s.studentId}${dues && dues[s._id] > 0.005 ? ` — ${x("বকেয়া {0}", money(dues[s._id]))}` : ""}`;
  return (
    <div className="space-y-3">
      <div><label className="label">{x("শ্রেণি")}</label>
        <select required className="input" value={cls} onChange={(e) => { setCls(e.target.value); onChange(""); }}>
          <option value="">{x("— শ্রেণি বাছাই করুন —")}</option>
          {(classes || []).map((c) => <option key={c.name} value={c.name}>{x(c.name)}</option>)}
        </select></div>
      <div><label className="label">{x("শিক্ষার্থী")}{cls && !loading && list.length > 0 && <span className="ml-2 font-normal text-slate-500">({x("মোট {0} জন", list.length)})</span>}</label>
        <select required={!!cls && list.length > 0} className="input" disabled={!cls || loading} value={value || ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">{!cls ? x("আগে শ্রেণি বাছাই করুন") : loading ? x("লোড হচ্ছে...") : list.length ? x("— শিক্ষার্থী বাছাই করুন —") : x("এই শ্রেণিতে কোনো শিক্ষার্থী নেই")}</option>
          {list.map((s) => <option key={s._id} value={s._id}>{label(s)}</option>)}
        </select></div>
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
    </div>
  );
}
