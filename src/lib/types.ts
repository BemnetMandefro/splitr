export type Person = {
  id: string;
  name: string;
};

export type Expense = {
  id: string;
  description: string;
  amountCents: number;
  paidById: string;
  sharedByIds: string[];
  shares?: Record<string, number>;
};

export type Group = {
  id: string;
  name: string;
  people: Person[];
  expenses: Expense[];
};