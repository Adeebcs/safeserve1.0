export interface Transaction {
  _id: string;
  amount: number;
  type: "credit" | "debit";
  status: "success" | "failed";
  createdAt: string;
  description?: string;
} 