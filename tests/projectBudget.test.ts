import { describe, expect, test } from "bun:test";
import { poundsToPence, projectBudget } from "../src/lib/domureva/funding/feasibility";

const input = { purchase: 14_000_000, works: 3_500_000, other: 800_000, contingencyPercent: 10, confirmedGrant: 0, loan: 5_000_000, ownerCash: 2_000_000, completedValue: 22_000_000 };

describe("property feasibility", () => {
  test("calculates integer pence and separates loan from grant", () => {
    const result = projectBudget(input);
    expect(result.total).toBe(18_650_000);
    expect(result.netCost).toBe(18_650_000);
    expect(result.loanRepayable).toBe(5_000_000);
    expect(result.cashGap).toBe(11_650_000);
    expect(result.valueSurplus).toBe(3_350_000);
  });
  test("confirmed grants reduce net cost, loans do not", () => {
    expect(projectBudget({ ...input, confirmedGrant: 1_000_000 }).netCost).toBe(17_650_000);
    expect(projectBudget({ ...input, loan: 0 }).netCost).toBe(projectBudget(input).netCost);
  });
  test("reports excess financing without negative funding gap", () => {
    const result = projectBudget({ ...input, ownerCash: 20_000_000 });
    expect(result.cashGap).toBe(0);
    expect(result.excessFinance).toBe(6_350_000);
  });
  test("rejects invalid or excessive values", () => {
    expect(() => projectBudget({ ...input, confirmedGrant: 9_000_000 })).toThrow();
    expect(() => projectBudget({ ...input, loan: -1 })).toThrow();
    expect(() => projectBudget({ ...input, contingencyPercent: 101 })).toThrow();
    expect(() => poundsToPence("1e3")).toThrow();
    expect(() => poundsToPence("1.001")).toThrow();
    expect(poundsToPence("12.30")).toBe(1230);
    expect(poundsToPence("0.01")).toBe(1);
  });
});
