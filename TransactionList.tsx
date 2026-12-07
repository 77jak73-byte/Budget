"use client";

import { Transaction } from "@/types/transaction";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

export function TransactionList({ transactions, onDelete, onEdit }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-8 text-center text-slate-500">
        Brak transakcji do wyświetlenia.
      </div>
    );
  }

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 font-medium">
        Transakcje
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500">
            <tr>
              <th className="px-4 py-2 text-left font-medium">Data</th>
              <th className="px-4 py-2 text-left font-medium">Typ</th>
              <th className="px-4 py-2 text-left font-medium">Kategoria</th>
              <th className="px-4 py-2 text-left font-medium">Opis</th>
              <th className="px-4 py-2 text-right font-medium">Kwota</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {sorted.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <td className="px-4 py-2.5">{t.date}</td>
                <td className="px-4 py-2.5">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs ${
                    t.type === "income"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300"
                  }`}>
                    {t.type === "income" ? "Przychód" : "Wydatek"}
                  </span>
                </td>
                <td className="px-4 py-2.5">{t.category}</td>
                <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{t.description || "—"}</td>
                <td className={`px-4 py-2.5 text-right font-medium ${
                  t.type === "income" ? "text-emerald-600" : "text-rose-600"
                }`}>
                  {t.type === "income" ? "+" : "−"}{t.amount.toFixed(2)} zł
                </td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  <button onClick={() => onEdit(t)} className="text-blue-600 hover:underline text-xs mr-3">
                    Edytuj
                  </button>
                  <button onClick={() => onDelete(t.id)} className="text-rose-600 hover:underline text-xs">
                    Usuń
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
