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
    if (loaded) {
      saveTransactions(transactions);
    }
  }, [transactions, loaded]);

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem("darkMode", String(newValue));
    if (newValue) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  };

  const handleAdd = (transaction: Transaction) => {
    setTransactions((prev) => [...prev, transaction]);
    setShowForm(false);
  };

  const handleUpdate = (updated: Transaction) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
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

  const handleEdit = (transaction: Transaction) => {
    setEditing(transaction);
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

    const csvContent = [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `budzet-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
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

  const totalIncome = filtered.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col">
        <div className="p-5 border-b border-slate-200 dark:border-slate-700">
          <h1 className="text-xl font-semibold text-blue-700 dark:text-blue-400">Budżet Domowy</h1>
          <p className="text-xs text-slate-500 mt-1">Śledzenie finansów</p>
        </div>

        <div className="p-4 space-y-1 flex-1">
          <button
            onClick={() => { setShowForm(true); setEditing(null); }}
            className="w-full text-left px-3 py-2 rounded hover:bg-blue-50 dark:hover:bg-slate-700 text-sm font-medium text-blue-700 dark:text-blue-400"
          >
            + Dodaj transakcję
          </button>
          <button
            onClick={exportToCSV}
            className="w-full text-left px-3 py-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-sm"
          >
            Eksportuj CSV
          </button>
          <button
            onClick={toggleDarkMode}
            className="w-full text-left px-3 py-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-sm"
          >
            {darkMode ? "☀️ Jasny motyw" : "🌙 Ciemny motyw"}
          </button>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500">
          Dane lokalne · localStorage
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-6xl mx-auto space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
              <div className="text-sm text-slate-500">Przychody</div>
              <div className="text-2xl font-semibold text-emerald-600 mt-1">
                {totalIncome.toFixed(2)} zł
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
              <div className="text-sm text-slate-500">Wydatki</div>
              <div className="text-2xl font-semibold text-rose-600 mt-1">
                {totalExpense.toFixed(2)} zł
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
              <div className="text-sm text-slate-500">Saldo</div>
              <div className={`text-2xl font-semibold mt-1 ${balance >= 0 ? "text-blue-600" : "text-orange-600"}`}>
                {balance.toFixed(2)} zł
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Miesiąc</label>
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="border border-slate-300 dark:border-slate-600 rounded px-3 py-1.5 text-sm bg-white dark:bg-slate-700"
              >
                <option value="all">Wszystkie</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Kategoria</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border border-slate-300 dark:border-slate-600 rounded px-3 py-1.5 text-sm bg-white dark:bg-slate-700"
              >
                <option value="all">Wszystkie</option>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            {(filterMonth !== "all" || filterCategory !== "all") && (
              <button
                onClick={() => { setFilterMonth("all"); setFilterCategory("all"); }}
                className="text-sm text-blue-600 hover:underline"
              >
                Wyczyść
              </button>
            )}
          </div>

          {/* Form (collapsible) */}
          {showForm && (
            <TransactionForm
              onAdd={handleAdd}
              onUpdate={handleUpdate}
              editing={editing}
              onCancelEdit={() => { setEditing(null); setShowForm(false); }}
            />
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
              <CategoryPieChart transactions={filtered} />
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
              <MonthlyBarChart transactions={filtered} />
            </div>
          </div>

          {/* List */}
          <TransactionList
            transactions={filtered}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>
      </main>
    </div>
  );
}
