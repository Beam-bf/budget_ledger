import React, { useState, useMemo, useRef, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

// ---- Design tokens (refined) ----
const ink = "#14213D";       // deeper ink navy
const paper = "#F7F1E3";     // warmer parchment cream
const paperLine = "#D8CCAE"; // richer ruled line, warm sepia
const gold = "#A8791F";      // deeper antique gold
const sage = "#3F5D3A";      // deeper forest green (income)
const rust = "#8C2F2F";      // deeper brick red (expense)
const slate = "#6E6455";     // warm muted brown-gray (was cool gray)
const cardShadow = "0 1px 3px rgba(20, 33, 61, 0.08), 0 1px 2px rgba(20, 33, 61, 0.06)";

const CATEGORIES = [
  { name: "Housing", color: "#7A5A36" },
  { name: "Food", color: "#3F5D3A" },
  { name: "Transport", color: "#2E5473" },
  { name: "Leisure", color: "#8C2F2F" },
  { name: "Savings", color: "#A8791F" },
  { name: "Other", color: "#5C4E7A" },
];

const seedTransactions = [
  { id: 1, date: "2026-07-01", desc: "Paycheck — July", category: "Savings", type: "income", amount: 3200 },
  { id: 2, date: "2026-07-01", desc: "Rent", category: "Housing", type: "expense", amount: 1150 },
  { id: 3, date: "2026-07-02", desc: "Grocery run", category: "Food", type: "expense", amount: 86.4 },
  { id: 4, date: "2026-07-03", desc: "Metro pass", category: "Transport", type: "expense", amount: 60 },
  { id: 5, date: "2026-07-04", desc: "Cinema night", category: "Leisure", type: "expense", amount: 32 },
  { id: 6, date: "2026-07-04", desc: "Freelance design gig", category: "Other", type: "income", amount: 420 },
  { id: 7, date: "2026-07-05", desc: "Coffee & pastries", category: "Food", type: "expense", amount: 14.5 },
];

const seedBudgets = {
  Housing: 1200,
  Food: 500,
  Transport: 150,
  Leisure: 150,
  Savings: 800,
  Other: 100,
};

function fmt(n) {
  const neg = n < 0;
  const v = Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${neg ? "−" : ""}$${v}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function BudgetLedger() {
  const [transactions, setTransactions] = useState(seedTransactions);
  const [budgets, setBudgets] = useState(seedBudgets);
  const [draft, setDraft] = useState({
    date: todayISO(),
    desc: "",
    category: CATEGORIES[0].name,
    type: "expense",
    amount: "",
  });
  const [stamped, setStamped] = useState(false);
  const nextId = useRef(seedTransactions.length + 1);

  const sorted = useMemo(
    () => [...transactions].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id),
    [transactions]
  );

  const withBalance = useMemo(() => {
    let running = 0;
    return sorted.map((t) => {
      running += t.type === "income" ? t.amount : -t.amount;
      return { ...t, balance: running };
    });
  }, [sorted]);

  const totals = useMemo(() => {
    const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income, expense, net: income - expense };
  }, [transactions]);

  const spendByCategory = useMemo(() => {
    return CATEGORIES.map((c) => {
      const spent = transactions
        .filter((t) => t.type === "expense" && t.category === c.name)
        .reduce((s, t) => s + t.amount, 0);
      return { ...c, spent, budget: budgets[c.name] || 0 };
    });
  }, [transactions, budgets]);

  useEffect(() => {
    setStamped(true);
    const id = setTimeout(() => setStamped(false), 420);
    return () => clearTimeout(id);
  }, [totals.net]);

  function addTransaction() {
    const amt = parseFloat(draft.amount);
    if (!draft.date || !draft.desc.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setTransactions((prev) => [
      ...prev,
      { id: nextId.current++, date: draft.date, desc: draft.desc.trim(), category: draft.category, type: draft.type, amount: amt },
    ]);
    setDraft((d) => ({ ...d, desc: "", amount: "" }));
  }

  function removeTransaction(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function updateBudget(name, value) {
    const v = parseFloat(value);
    setBudgets((b) => ({ ...b, [name]: isNaN(v) ? 0 : v }));
  }

  return (
    <div style={{ background: paper, minHeight: "100vh", color: ink }} className="font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
        .font-display { font-family: 'Fraunces', serif; font-optical-sizing: auto; }
        .font-mono-num { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
        .font-sans { font-family: 'Inter', sans-serif; }
        .ledger-row:hover .del-btn, .del-btn:focus-visible { opacity: 1; }
        @media (hover: none) { .ledger-row .del-btn { opacity: 1; } }
        .stamp {
          transition: transform 0.42s cubic-bezier(.34,1.7,.4,1), box-shadow 0.42s ease;
        }
        .stamp.thud {
          transform: scale(1.06) rotate(-2.5deg);
        }
        @media (prefers-reduced-motion: reduce) {
          .stamp { transition: none !important; }
        }
        .ruled-input:focus {
          outline: 2px solid ${gold};
          outline-offset: 2px;
        }
      `}</style>

      {/* Header */}
      <header className="max-w-5xl mx-auto px-6 pt-10 pb-6">
        <div className="flex items-baseline justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2" style={{ color: gold }}>
              <span style={{ fontSize: 16 }}>📖</span>
              <span className="text-xs tracking-widest uppercase font-semibold">Personal Ledger</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl mt-1" style={{ color: ink }}>
              The Household Book
            </h1>
          </div>
          <div className="text-sm font-mono-num" style={{ color: slate }}>
            {withBalance.length} {withBalance.length === 1 ? "entry" : "entries"}
          </div>
        </div>
        <div className="h-px mt-6" style={{ background: paperLine }} />
      </header>

      <main className="max-w-5xl mx-auto px-6 pb-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: ledger */}
        <div className="lg:col-span-2">
          {/* Summary strip */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <SummaryCard label="Income" value={totals.income} color={sage} icon={<span>▲</span>} />
            <SummaryCard label="Expenses" value={totals.expense} color={rust} icon={<span>▼</span>} />
            <div className={`stamp ${stamped ? "thud" : ""}`}>
              <div
                className="rounded-full aspect-square flex flex-col items-center justify-center text-center border-4 mx-auto"
                style={{
                  borderColor: gold,
                  borderStyle: "double",
                  color: ink,
                  width: "100%",
                  maxWidth: 128,
                  transform: "rotate(-3deg)",
                  background: "#FFFDF7",
                  boxShadow: "0 2px 6px rgba(20, 33, 61, 0.12), inset 0 0 0 1px rgba(168, 121, 31, 0.15)",
                }}
              >
                <span className="text-[10px] uppercase tracking-widest" style={{ color: gold }}>Balance</span>
                <span className="font-mono-num text-lg font-semibold leading-tight">{fmt(totals.net)}</span>
              </div>
            </div>
          </div>

          {/* Add entry */}
          <div className="mb-6 p-4 rounded-sm" style={{ border: `1px solid ${paperLine}`, background: "#FFFDF7", boxShadow: cardShadow }}>
            <div className="text-xs uppercase tracking-widest mb-3" style={{ color: slate }}>New entry</div>
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
              <input
                type="date"
                aria-label="Entry date"
                value={draft.date}
                onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))}
                className="ruled-input sm:col-span-1 px-2 py-2 text-sm bg-transparent"
                style={{ border: `1px solid ${paperLine}`, color: ink }}
              />
              <input
                type="text"
                placeholder="Description"
                aria-label="Description"
                value={draft.desc}
                onChange={(e) => setDraft((d) => ({ ...d, desc: e.target.value }))}
                className="ruled-input sm:col-span-2 px-2 py-2 text-sm bg-transparent"
                style={{ border: `1px solid ${paperLine}`, color: ink }}
              />
              <select
                aria-label="Category"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className="ruled-input sm:col-span-1 px-2 py-2 text-sm bg-transparent"
                style={{ border: `1px solid ${paperLine}`, color: ink }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
              <select
                aria-label="Entry type"
                value={draft.type}
                onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))}
                className="ruled-input sm:col-span-1 px-2 py-2 text-sm bg-transparent"
                style={{ border: `1px solid ${paperLine}`, color: ink }}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input
                type="number"
                placeholder="Amount"
                aria-label="Amount"
                value={draft.amount}
                onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
                className="ruled-input sm:col-span-1 px-2 py-2 text-sm font-mono-num bg-transparent"
                style={{ border: `1px solid ${paperLine}`, color: ink }}
              />
            </div>
            <button
              onClick={addTransaction}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-sm"
              style={{ background: ink, color: paper }}
            >
              + Record entry
            </button>
          </div>

          {/* Ledger table */}
          <div>
            <div
              className="grid text-xs uppercase tracking-widest pb-2 mb-1"
              style={{ gridTemplateColumns: "80px 1fr 90px 90px 90px 28px", color: slate, borderBottom: `2px solid ${ink}` }}
            >
              <span>Date</span>
              <span>Description</span>
              <span className="text-right">Category</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Balance</span>
              <span></span>
            </div>
            {withBalance.map((t) => (
              <div
                key={t.id}
                className="ledger-row grid items-center py-2 text-sm"
                style={{ gridTemplateColumns: "80px 1fr 90px 90px 90px 28px", borderBottom: `1px solid ${paperLine}` }}
              >
                <span className="font-mono-num text-xs" style={{ color: slate }}>{t.date.slice(5)}</span>
                <span>{t.desc}</span>
                <span className="text-right text-xs" style={{ color: slate }}>{t.category}</span>
                <span
                  className="text-right font-mono-num"
                  style={{ color: t.type === "income" ? sage : rust }}
                >
                  {t.type === "income" ? "+" : "−"}{fmt(t.amount).slice(1)}
                </span>
                <span className="text-right font-mono-num">{fmt(t.balance)}</span>
                <button
                  onClick={() => removeTransaction(t.id)}
                  className="del-btn opacity-0 transition-opacity justify-self-end"
                  style={{ color: rust }}
                  aria-label={`Delete entry: ${t.desc}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: budgets */}
        <aside>
          <div className="text-xs uppercase tracking-widest mb-3" style={{ color: slate }}>Monthly allowances</div>
          <div className="space-y-4 mb-8">
            {spendByCategory.map((c) => {
              const pct = c.budget > 0 ? Math.min(100, (c.spent / c.budget) * 100) : 0;
              const over = c.spent > c.budget && c.budget > 0;
              return (
                <div key={c.name}>
                  <div className="flex items-baseline justify-between text-sm mb-1">
                    <span>{c.name}</span>
                    <span className="font-mono-num text-xs" style={{ color: over ? rust : slate }}>
                      {fmt(c.spent).slice(1)} / <input
                        type="number"
                        value={c.budget}
                        onChange={(e) => updateBudget(c.name, e.target.value)}
                        className="ruled-input font-mono-num text-xs bg-transparent w-14 text-right"
                        style={{ border: "none", borderBottom: `1px solid ${paperLine}`, color: slate }}
                      />
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: paperLine }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: over ? rust : c.color, transition: "width 0.5s ease" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-xs uppercase tracking-widest mb-3" style={{ color: slate }}>Spending by category</div>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendByCategory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: slate }} axisLine={{ stroke: paperLine }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: slate }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => fmt(v)}
                  contentStyle={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 12, border: `1px solid ${paperLine}`, background: paper }}
                />
                <Bar dataKey="spent" radius={[3, 3, 0, 0]}>
                  {spendByCategory.map((c, i) => (
                    <Cell key={i} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </aside>
      </main>
    </div>
  );
}

function SummaryCard({ label, value, color, icon }) {
  return (
    <div className="p-3 rounded-sm" style={{ border: `1px solid ${paperLine}`, background: "#FFFDF7", boxShadow: cardShadow }}>
      <div className="flex items-center gap-1.5 text-xs uppercase tracking-widest" style={{ color }}>
        {icon} {label}
      </div>
      <div className="font-mono-num text-xl mt-1" style={{ color: ink }}>{fmt(value)}</div>
    </div>
  );
}