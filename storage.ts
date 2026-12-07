import { Transaction } from "@/types/transaction";

const STORAGE_KEY = "budget-transactions";

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function getSampleTransactions(): Transaction[] {
  const now = new Date();
  const thisMonth = now.toISOString().slice(0, 7);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15)
    .toISOString()
    .slice(0, 7);

  return [
    {
      id: generateId(),
      amount: 5500,
      type: "income",
      category: "Wynagrodzenie",
      tags: ["praca"],
      description: "Wypłata",
      date: `${thisMonth}-01`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 120.5,
      type: "expense",
      category: "Jedzenie",
      tags: ["zakupy"],
      description: "Zakupy w Biedronce",
      date: `${thisMonth}-05`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 80,
      type: "expense",
      category: "Transport",
      tags: ["paliwo"],
      description: "Paliwo",
      date: `${thisMonth}-08`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 45,
      type: "expense",
      category: "Rozrywka",
      tags: ["kino"],
      description: "Bilet do kina",
      date: `${thisMonth}-12`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 200,
      type: "expense",
      category: "Mieszkanie",
      tags: ["rachunki"],
      description: "Prąd i internet",
      date: `${thisMonth}-15`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 5200,
      type: "income",
      category: "Wynagrodzenie",
      tags: ["praca"],
      description: "Wypłata",
      date: `${lastMonth}-01`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 95.3,
      type: "expense",
      category: "Jedzenie",
      tags: ["zakupy"],
      description: "Zakupy",
      date: `${lastMonth}-10`,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      amount: 60,
      type: "expense",
      category: "Transport",
      tags: ["komunikacja"],
      description: "Bilety",
      date: `${lastMonth}-18`,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    // First time – load sample data
    const sample = getSampleTransactions();
    saveTransactions(sample);
    return sample;
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}
