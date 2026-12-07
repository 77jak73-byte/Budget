export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  tags: string[];
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string;
}

export const DEFAULT_CATEGORIES = [
  "Jedzenie",
  "Transport",
  "Mieszkanie",
  "Rozrywka",
  "Zdrowie",
  "Ubrania",
  "Inne",
  "Wynagrodzenie",
  "Inne przychody",
];
