import { describe, expect, it } from "vitest";
import { AppendOnlyLedger } from "../ledger";
import { canAccessFeature } from "../rbac";

describe("Five-Rule Append-Only Ledger & RBAC/FBAC", () => {
  it("enforces balanced postings, monotonic seqIds, and append-only reversals", () => {
    const ledger = new AppendOnlyLedger();

    // Randomized property check across 50 transactions
    for (let i = 1; i <= 50; i++) {
      const amount = BigInt(i * 5000);
      const rows = ledger.postTransaction({
        txGroupId: `tx-${i}`,
        eventType: "SAMPLE_ALLOCATION",
        actorRole: "SUPER_ADMIN",
        referenceId: `RFQ-${1000 + i}`,
        postings: [
          { accountCode: "THIKA_SAMPLE_STOCK", direction: "CREDIT", amountScaled: amount },
          { accountCode: "CLIENT_SAMPLE_ALLOCATED", direction: "DEBIT", amountScaled: amount },
        ],
      });
      expect(rows).toHaveLength(2);
    }

    // Reversal appends new rows without deleting or mutating existing rows
    const countBefore = ledger.getAll().length;
    ledger.reverseTransaction("tx-1", "SUPER_ADMIN", "tx-rev-1");
    const all = ledger.getAll();
    expect(all.length).toBe(countBefore + 2);

    // Strictly monotonic seqIds & exact BigInt balance across entire ledger
    let debits = BigInt(0);
    let credits = BigInt(0);
    for (let idx = 0; idx < all.length; idx++) {
      if (idx > 0) {
        expect(all[idx].seqId > all[idx - 1].seqId).toBe(true);
      }
      if (all[idx].direction === "DEBIT") debits += all[idx].amountScaled;
      else credits += all[idx].amountScaled;
    }
    expect(debits).toBe(credits);
  });

  it("rejects unbalanced transactions", () => {
    const ledger = new AppendOnlyLedger();
    expect(() =>
      ledger.postTransaction({
        txGroupId: "bad-tx",
        eventType: "SAMPLE_ALLOCATION",
        actorRole: "SUPER_ADMIN",
        referenceId: "RFQ-9999",
        postings: [
          { accountCode: "A", direction: "DEBIT", amountScaled: BigInt(100) },
          { accountCode: "B", direction: "CREDIT", amountScaled: BigInt(99) },
        ],
      })
    ).toThrow(/Unbalanced transaction/);
  });

  it("enforces RBAC + FBAC gates", () => {
    const flags = {
      blogEnabled: false,
      analyticsWidgetEnabled: true,
      whatsappQuoteEnabled: true,
      emailQuoteEnabled: true,
    };
    expect(
      canAccessFeature({ role: "VIEWER", permission: "product:write", flags })
    ).toBe(false);
    expect(
      canAccessFeature({
        role: "SUPER_ADMIN",
        permission: "blog:toggle",
        feature: "blogEnabled",
        flags,
      })
    ).toBe(false);
    expect(
      canAccessFeature({ role: "SUPER_ADMIN", permission: "product:write", flags })
    ).toBe(true);
  });
});