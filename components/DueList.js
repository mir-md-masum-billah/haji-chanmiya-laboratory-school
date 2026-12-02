"use client";
import { useLang } from "./LangProvider";
import { months } from "@/lib/school";

// একজন শিক্ষার্থীর সব বকেয়া (মাসিক বেতন, পরীক্ষা ফি, অন্যান্য) একসাথে। onPick দিলে প্রতিটি সারি বাছাই করা যায়।
export const dueTitle = (i, x, n) => `${x(i.title)}${i.period && i.month ? ` — ${x(months[i.month - 1])} ${n(i.year)}` : ""}`;

export default function DueList({ items, picked, onPick }) {
  const { x, n, money } = useLang();
  const total = items.reduce((t, i) => t + Math.max(0, i.due), 0);
  if (!items.length) return <p className="rounded-lg bg-brand-light p-3 text-sm text-brand">{x("কোনো বকেয়া নেই")}</p>;
  return (
    <div className="rounded-xl border border-red-200 bg-red-50/50 p-3">
      <p className="mb-2 flex justify-between text-sm font-semibold"><span>{x("এই শিক্ষার্থীর বকেয়া ফি")}</span><span className="text-red-600">{x("মোট বকেয়া")} {money(total)}</span></p>
      <ul className="space-y-1.5">{items.map((i) => {
        const row = <><span>{dueTitle(i, x, n)}<span className="block text-xs text-slate-500">{i.invoiceNo}{i.category === "exam" ? ` · ${x("পরীক্ষা ফি")}` : ""}</span></span><span className="font-bold text-red-600">{money(i.due)}</span></>;
        return <li key={i._id}>{onPick
          ? <button type="button" onClick={() => onPick(i)} className={`flex w-full items-center justify-between gap-3 rounded-lg border-2 bg-white p-2.5 text-left text-sm transition hover:border-gold ${picked === i._id ? "border-gold" : "border-slate-200"}`}>{row}</button>
          : <div className="flex items-center justify-between gap-3 rounded-lg bg-white p-2.5 text-sm">{row}</div>}</li>;
      })}</ul>
    </div>
  );
}
