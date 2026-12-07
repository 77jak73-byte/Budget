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

  useEffect(() => {
    setTransactions(loadTransactions());
    setLoaded(true);

    // Load dark mode preference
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
  };

  const handleUpdate = (updated: Transaction) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (editing?.id === id) setEditing(null);
  };

  const handleEdit = (transaction: Transaction) => {
    setEditing(transaction);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportToCSV = () => {
    const headers = [
      "Data",
      "Typ",
      "Kategoria",
      "Kwota",
      "Opis",
      "Tagi",
    ];
    const rows = filtered.map((t) => [
      t.date,
      t.type === "income" ? "Przychód" : "Wydatek",
      t.category,
      t.amount.toFixed(2).replace(".", ","),
      `"${(t.description || "").replace(/"/g, '""')}"`,
      `"${t.tags.join(", ")}"`,
    ]);

    const csvContent = [
      headers.join(";"),
      ...rows.map((r) => r.join(";")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `budzet-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Unique months from transactions
  const availableMonths = useMemo(() => {
    const months = new Set(transactions.map((t) => t.date.slice(0, 7)));
    return Array.from(months).sort().reverse();
  }, [transactions]);

  // Filtered transactions
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const monthOk = filterMonth === "all" || t.date.startsWith(filterMonth);
      const catOk = filterCategory === "all" || t.category === filterCategory;
      return monthOk && catOk;
    });
  }, [transactions, filterMonth, filterCategory]);

  const totalIncome = filtered
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filtered
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        <header className="text-center relative">
          <h1 className="text-3xl md:text-4xl font-bold">Budżet Domowy</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Prosta aplikacja do śledzenia przychodów i wydatków
          </p>
          <button
            onClick={toggleDarkMode}
            className="absolute top-0 right-0 px-3 py-1 text-sm border rounded hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Przełącz motyw"
          >
            {darkMode ? "☀️ Jasny" : "🌙 Ciemny"}
          </button>
        </header>

        {/* Filtry + eksport */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow flex flex-wrap gap-4 items-end justify-between">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-1">Miesiąc</label>
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="border rounded px-3 py-2 dark:bg-gray-700"
              >
                <option value="all">Wszystkie</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Kategoria</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="border rounded px-3 py-2 dark:bg-gray-700"
              >
                <option value="all">Wszystkie</option>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            {(filterMonth !== "all" || filterCategory !== "all") && (
              <button
                onClick={() => {
                  setFilterMonth("all");
                  setFilterCategory("all");
                }}
                className="text-sm text-blue-600 hover:underline"
              >
                Wyczyść filtry
              </button>
            )}
          </div>
          <button
            onClick={exportToCSV}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm"
          >
            Eksportuj CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg text-center">
            <div className="text-sm text-green-700 dark:text-green-300">
              Przychody
            </div>
            <div className="text-2xl font-bold text-green-600">
              {totalIncome.toFixed(2)} zł
            </div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg text-center">
            <div className="text-sm text-red-700 dark:text-red-300">Wydatki</div>
            <div className="text-2xl font-bold text-red-600">
              {totalExpense.toFixed(2)} zł
            </div>
          </div>
          <div
            className={`p-4 rounded-lg text-center ${
              balance >= 0
                ? "bg-blue-50 dark:bg-blue-900/30"
                : "bg-orange-50 dark:bg-orange-900/30"
            }`}
          >
            <div className="text-sm">Saldo</div>
            <div
              className={`text-2xl font-bold ${
                balance >= 0 ? "text-blue-600" : "text-orange-600"
              }`}
            >
              {balance.toFixed(2)} zł
            </div>
          </div>
        </div>

        <TransactionForm
          onAdd={handleAdd}
          onUpdate={handleUpdate}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CategoryPieChart transactions={filtered} />
          <MonthlyBarChart transactions={filtered} />
        </div>

        <TransactionList
          transactions={filtered}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
}
