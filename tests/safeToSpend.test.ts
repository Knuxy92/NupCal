import { describe, expect, test } from "bun:test";
import { computeSafeToSpend } from "../lib/money/safeToSpend";
import type { MoneyData, MoneyRule, MoneyRuleOccurrence, MoneyWallet } from "../lib/money/types";

function wallet(id: string, kind: "main" | "sub", openingBalanceSatang: number, sortOrder = 0): MoneyWallet {
  return {
    id,
    name: kind === "main" ? "กระเป๋าหลัก" : `กระเป๋าย่อย ${id}`,
    kind,
    openingBalanceSatang,
    sortOrder,
    createdAt: 1,
    updatedAt: 1,
  };
}

function rule(overrides: Partial<MoneyRule> & Pick<MoneyRule, "id" | "name" | "type" | "nextDueOn" | "amountSatang" | "walletId">): MoneyRule {
  return {
    isActive: true,
    frequency: "monthly",
    overduePolicy: "stay",
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

function occurrence(
  overrides: Partial<MoneyRuleOccurrence> & Pick<MoneyRuleOccurrence, "id" | "ruleId" | "dueOn">,
): MoneyRuleOccurrence {
  const { id, ruleId, dueOn, snapshot, ...rest } = overrides;
  return {
    id,
    ruleId,
    dueOn,
    status: "pending",
    snapshot: snapshot ?? {
      ruleName: "รายการประจำ",
      type: "expense",
      amountSatang: 10_000,
      walletId: "main",
      confirmMode: "combined",
      splits: [],
    },
    createdAt: 1,
    updatedAt: 1,
    ...rest,
  };
}

function data(partial: Partial<MoneyData>): MoneyData {
  return {
    settings: null,
    wallets: [wallet("main", "main", 0)],
    categories: [],
    transactions: [],
    budgets: [],
    rules: [],
    occurrences: [],
    ...partial,
  };
}

describe("computeSafeToSpend", () => {
  test("calculates breakdown, projection, and normal state", () => {
    const result = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 1_000_000, 0), wallet("save", "sub", 200_000, 1)],
        rules: [
          rule({
            id: "rent",
            name: "ค่าเช่า",
            type: "expense",
            nextDueOn: "2027-01-15",
            amountSatang: 50_000,
            walletId: "main",
          }),
          rule({
            id: "salary",
            name: "เงินเดือน",
            type: "income",
            nextDueOn: "2027-01-15",
            amountSatang: 9_000_000,
            walletId: "main",
            frequency: "weekly",
          }),
        ],
        occurrences: [
          occurrence({
            id: "occ-phone",
            ruleId: "phone",
            dueOn: "2027-01-10",
            snapshot: {
              ruleName: "ค่าโทรศัพท์",
              type: "expense",
              amountSatang: 100_000,
              walletId: "main",
              confirmMode: "combined",
              splits: [],
            },
          }),
        ],
      }),
      "2027-01-10",
    );

    expect(result.upcoming.map((item) => item.id)).toEqual(["occ-phone", "projected:rent:2027-01-15"]);
    expect(result.summary.availableSatang).toBe(1_200_000);
    expect(result.summary.reservedRecurringSatang).toBe(150_000);
    expect(result.summary.reservedSubWalletsSatang).toBe(200_000);
    expect(result.summary.safeSatang).toBe(850_000);
    expect(result.summary.daysLeft).toBe(22);
    expect(result.summary.perDaySatang).toBe(38_636);
    expect(result.summary.reservedPercent).toBe(29);
    expect(result.summary.state).toBe("normal");
    expect(result.summary.statusLabel).toBe("ปกติ");
    expect(result.summary.periodLabel).toContain("31");
  });

  test("projects multiple future occurrences within the month and ignores inactive/deleted rules", () => {
    const result = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 1_000_000)],
        rules: [
          rule({
            id: "weekly",
            name: "ของใช้",
            type: "expense",
            nextDueOn: "2027-01-12",
            amountSatang: 10_000,
            walletId: "main",
            frequency: "weekly",
          }),
          rule({
            id: "inactive",
            name: "ปิดอยู่",
            type: "expense",
            nextDueOn: "2027-01-15",
            amountSatang: 99_000,
            walletId: "main",
            isActive: false,
          }),
          rule({
            id: "deleted",
            name: "ลบแล้ว",
            type: "expense",
            nextDueOn: "2027-01-15",
            amountSatang: 99_000,
            walletId: "main",
            deletedAt: 5,
          }),
        ],
      }),
      "2027-01-10",
    );

    expect(result.upcoming.map((item) => item.dueOn)).toEqual(["2027-01-12", "2027-01-19", "2027-01-26"]);
    expect(result.summary.reservedRecurringSatang).toBe(30_000);
    expect(result.summary.safeSatang).toBe(970_000);
  });

  test("includes overdue pending expense and skips duplicate projection dates", () => {
    const result = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 500_000)],
        rules: [
          rule({
            id: "bill",
            name: "ค่าบิล",
            type: "expense",
            nextDueOn: "2027-01-05",
            amountSatang: 10_000,
            walletId: "main",
            frequency: "weekly",
          }),
        ],
        occurrences: [
          occurrence({
            id: "occ-overdue",
            ruleId: "bill",
            dueOn: "2027-01-05",
            snapshot: {
              ruleName: "ค่าบิล",
              type: "expense",
              amountSatang: 10_000,
              walletId: "main",
              confirmMode: "combined",
              splits: [],
            },
          }),
        ],
      }),
      "2027-01-10",
    );

    expect(result.upcoming.map((item) => item.dueOn)).toEqual([
      "2027-01-05",
      "2027-01-12",
      "2027-01-19",
      "2027-01-26",
    ]);
    expect(result.upcoming[0].typeLabel).toContain("เลยกำหนด");
    expect(result.summary.reservedRecurringSatang).toBe(40_000);
    expect(result.summary.safeSatang).toBe(460_000);
  });

  test("subtracts sub-wallet upcoming obligations from reserved sub-wallet balance", () => {
    const result = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 1_000_000, 0), wallet("save", "sub", 200_000, 1)],
        rules: [
          rule({
            id: "insurance",
            name: "ประกัน",
            type: "expense",
            nextDueOn: "2027-01-20",
            amountSatang: 50_000,
            walletId: "save",
          }),
        ],
      }),
      "2027-01-10",
    );

    expect(result.summary.availableSatang).toBe(1_200_000);
    expect(result.summary.reservedRecurringSatang).toBe(50_000);
    expect(result.summary.reservedSubWalletsSatang).toBe(150_000);
    expect(result.summary.safeSatang).toBe(1_000_000);
  });

  test("marks negative state when obligations exceed main wallet balance", () => {
    const result = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 50_000), wallet("save", "sub", 100_000)],
        occurrences: [
          occurrence({
            id: "occ-rent",
            ruleId: "rent",
            dueOn: "2027-01-15",
            snapshot: {
              ruleName: "ค่าเช่า",
              type: "expense",
              amountSatang: 120_000,
              walletId: "main",
              confirmMode: "combined",
              splits: [],
            },
          }),
        ],
      }),
      "2027-01-10",
    );

    expect(result.summary.safeSatang).toBe(-70_000);
    expect(result.summary.shortfallSatang).toBe(70_000);
    expect(result.summary.perDaySatang).toBe(0);
    expect(result.summary.state).toBe("negative");
    expect(result.summary.statusLabel).toBe("ติดลบ");
  });

  test("marks tight state when reserved share is high or safe amount is zero", () => {
    const highReserve = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 100_000)],
        occurrences: [
          occurrence({
            id: "occ",
            ruleId: "bill",
            dueOn: "2027-01-20",
            snapshot: {
              ruleName: "บิล",
              type: "expense",
              amountSatang: 90_000,
              walletId: "main",
              confirmMode: "combined",
              splits: [],
            },
          }),
        ],
      }),
      "2027-01-10",
    );
    expect(highReserve.summary.safeSatang).toBe(10_000);
    expect(highReserve.summary.reservedPercent).toBe(90);
    expect(highReserve.summary.state).toBe("tight");

    const zeroSafe = computeSafeToSpend(
      data({
        wallets: [wallet("main", "main", 100_000)],
        occurrences: [
          occurrence({
            id: "occ-zero",
            ruleId: "bill",
            dueOn: "2027-01-20",
            snapshot: {
              ruleName: "บิล",
              type: "expense",
              amountSatang: 100_000,
              walletId: "main",
              confirmMode: "combined",
              splits: [],
            },
          }),
        ],
      }),
      "2027-01-10",
    );
    expect(zeroSafe.summary.safeSatang).toBe(0);
    expect(zeroSafe.summary.state).toBe("tight");
  });

  test("respects excluded transaction ids and handles empty data", () => {
    const base = data({
      wallets: [wallet("main", "main", 100_000)],
      transactions: [
        {
          id: "tx-excluded",
          type: "expense",
          amountSatang: 40_000,
          occurredOn: "2027-01-08",
          walletId: "main",
          categoryId: null,
          origin: "manual",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
    });

    expect(computeSafeToSpend(base, "2027-01-10").summary.safeSatang).toBe(60_000);
    expect(computeSafeToSpend(base, "2027-01-10", ["tx-excluded"]).summary.safeSatang).toBe(100_000);

    const empty = computeSafeToSpend(
      data({ wallets: [wallet("main", "main", 0)] }),
      "2027-01-10",
    );
    expect(empty.upcoming).toEqual([]);
    expect(empty.summary.safeSatang).toBe(0);
    expect(empty.summary.availableSatang).toBe(0);
  });
});