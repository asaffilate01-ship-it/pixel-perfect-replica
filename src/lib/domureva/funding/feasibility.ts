export type ProjectBudget = {
  purchase: number;
  works: number;
  other: number;
  contingencyPercent: number;
  confirmedGrant: number;
  loan: number;
  ownerCash: number;
  completedValue: number;
};

export function poundsToPence(value: string): number {
  const amount = value.trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(amount)) throw new Error("Enter a non-negative amount with at most two decimal places.");
  const [whole = "0", fraction = ""] = amount.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

/** Monetary inputs are integer pence. Loans fund costs but remain repayable. */
export function projectBudget(input: ProjectBudget) {
  const { contingencyPercent, ...money } = input;
  if (!Number.isInteger(contingencyPercent) || contingencyPercent < 0 || contingencyPercent > 100) {
    throw new Error("Contingency must be a whole percentage between 0 and 100.");
  }
  if (Object.values(money).some((n) => !Number.isSafeInteger(n) || n < 0 || n > 9_999_999_999)) {
    throw new Error("Amounts must be non-negative whole pence within the supported range.");
  }
  const contingency = Math.round(input.works * contingencyPercent / 100);
  const total = input.purchase + input.works + input.other + contingency;
  if (input.confirmedGrant > input.works + contingency || input.confirmedGrant > total) {
    throw new Error("Confirmed grant exceeds the illustrated works costs. Check award conditions.");
  }
  const netCost = total - input.confirmedGrant;
  const financing = input.loan + input.ownerCash;
  return {
    contingency,
    total,
    netCost,
    cashGap: Math.max(0, netCost - financing),
    excessFinance: Math.max(0, financing - netCost),
    loanRepayable: input.loan,
    valueSurplus: input.completedValue - netCost,
  };
}
