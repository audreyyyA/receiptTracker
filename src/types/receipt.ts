import type { Category } from "./category";

export interface Receipt {
  id: number;
  merchant: string;
  amount: number;
  date: Date;
  categoryId: number;
  filePath: string;
  category: Category;
}

export interface CreateReceiptInput {
  merchant: string;
  amount: number;
  date: string;
  categoryId: number;
  filePath?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}
