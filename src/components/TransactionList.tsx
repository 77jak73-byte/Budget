"use client";

import { Transaction } from "@/types/transaction";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

export function TransactionList({
  transactions,
  onDelete,
  onEdit,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        Brak transakcji. Dodaj pierwszą powyżej.
      </p>
    );
  }

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <h2 className="text-xl font-semibold p-4 border-b">Transakcje</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium">Data</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Typ</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Kategoria</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Opis</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Tagi</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Kwota</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sorted.map((t) => (
              <tr
                key={t.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <td className="px-4 py-3 text-sm">{t.date}</td>
                <td className="px-4 py-3 text-sm">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      t.type === "income"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                    }`}
                  >
                    {t.type === "income" ? "Przychód" : "Wydatek"}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">{t.category}</td>
                <td className="px-4 py-3 text-sm">{t.description || "—"}</td>
                <td className="px-4 py-3 text-sm">
                  {t.tags.length > 0 ? t.tags.join(", ") : "—"}
                </td>
                <td
                  className={`px-4 py-3 text-sm text-right font-medium ${
                    t.type === "income" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {t.type === "income" ? "+" : "-"}
                  {t.amount.toFixed(2)} zł
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => onEdit(t)}
                    className="text-blue-500 hover:text-blue-700 text-sm"
                  >
                    Edytuj
                  </button>
                  <button
                    onClick={() => onDelete(t.id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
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
