"use client";

import { useEffect, useState, useMemo } from "react";
import { Transaction, DEFAULT_CATEGORIES } from "@/types/transaction";
import { loadTransactions, saveTransactions } from "@/lib/storage";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionList } from "@/components/TransactionList";
import { CategoryPieChart, MonthlyBarChart } from "@/components/Charts";

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    setTransactions(loadTransactions());
    setLoaded(true);

    const saved = localStorage.getItem("darkMode");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "true" : prefersDark;
    setDarkMode(isDark);
    if (isDark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    if (loaded) saveTransactions(transactions);
  }, [transactions, loaded]);

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem("darkMode", String(newValue));
    document.documentElement.classList.toggle("dark", newValue);
  };

  const handleAdd = (t: Transaction) => {
    setTransactions((prev) => [...prev, t]);
    setShowForm(false);
  };

  const handleUpdate = (updated: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setEditing(null);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (editing?.id === id) {
      setEditing(null);
      setShowForm(false);
    }
  };

  const handleEdit = (t: Transaction) => {
    setEditing(t);
    setShowForm(true);
  };

  const exportToCSV = () => {
    const headers = ["Data", "Typ", "Kategoria", "Kwota", "Opis", "Tagi"];
    const rows = filtered.map((t) => [
      t.date,
      t.type === "income" ? "Przychód" : "Wydatek",
      t.category,
      t.amount.toFixed(2).replace(".", ","),
      `"${(t.description || "").replace(/"/g, '""')}"`,
      `"${t.tags.join(", ")}"`,
    ]);
    const csv = [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `budzet-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const availableMonths = useMemo(() => {
    const months = new Set(transactions.map((t) => t.date.slice(0, 7)));
    return Array.from(months).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const monthOk = filterMonth === "all" || t.date.startsWith(filterMonth);
      const catOk = filterCategory === "all" || t.category === filterCategory;
      return monthOk && catOk;
    });
  }, [transactions, filterMonth, filterCategory]);

  const totalIncome = filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50/30 dark:from-slate-950 dark:to-slate-900 text-slate-800 dark:text-slate-100">
      {/* Top bar */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold text-sm">B</div>
            <span className="font-semibold text-lg">Budżet</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportToCSV}
              className="text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Eksport
            </button>
            <button
              onClick={toggleDarkMode}
              className="text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
            <button
              onClick={() => { setShowForm(true); setEditing(null); }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg shadow-sm"
            >
              + Dodaj
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Hero balance */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
          <div className="text-sm text-slate-500">Saldo</div>
          <div className={`text-4xl font-bold mt-1 ${balance >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
            {balance.toFixed(2)} zł
          </div>
          <div className="flex gap-6 mt-4 text-sm">
            <div>
              <span className="text-slate-500">Przychody </span>
              <span className="font-medium text-emerald-600">{totalIncome.toFixed(2)} zł</span>
            </div>
            <div>
              <span className="text-slate-500">Wydatki </span>
              <span className="font-medium text-rose-500">{totalExpense.toFixed(2)} zł</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm shadow-sm"
          >
            <option value="all">Wszystkie miesiące</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm shadow-sm"
          >
            <option value="all">Wszystkie kategorie</option>
            {DEFAULT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {(filterMonth !== "all" || filterCategory !== "all") && (
            <button
              onClick={() => { setFilterMonth("all"); setFilterCategory("all"); }}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Wyczyść
            </button>
          )}
        </div>

        {showForm && (
          <TransactionForm
            onAdd={handleAdd}
            onUpdate={handleUpdate}
            editing={editing}
            onCancelEdit={() => { setEditing(null); setShowForm(false); }}
          />
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4">
            <CategoryPieChart transactions={filtered} />
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4">
            <MonthlyBarChart transactions={filtered} />
          </div>
        </div>

        <TransactionList
          transactions={filtered}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      </main>
    </div>
  );
}
