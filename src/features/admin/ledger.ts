export type LedgerDirection = "DEBIT" | "CREDIT";

export interface LedgerPostingInput {
  accountCode: string;
  direction: LedgerDirection;
  /** Exact scaled integer units (e.g. milliters or whole sample units) — zero float math */
  amountScaled: bigint;
}

export interface LedgerEntry {
  readonly seqId: bigint;
  readonly txGroupId: string;
  readonly accountCode: string;
  readonly direction: LedgerDirection;
  readonly amountScaled: bigint;
  readonly eventType: string;
  readonly actorRole: string;
  readonly referenceId: string;
  readonly reversalOfSeq: bigint | null;
}

export class AppendOnlyLedger {
  private entries: LedgerEntry[] = [];
  private nextSeq: bigint = BigInt(1);

  public getAll(): readonly LedgerEntry[] {
    return this.entries;
  }

  /**
   * Rules 1–5: Balanced, Atomic, Exact BigInt, Append-Only, Monotonic seqId
   */
  public postTransaction(params: {
    txGroupId: string;
    eventType: string;
    actorRole: string;
    referenceId: string;
    postings: LedgerPostingInput[];
    reversalOfSeq?: bigint | null;
  }): readonly LedgerEntry[] {
    if (params.postings.length < 2) {
      throw new Error("Transaction must contain at least two postings.");
    }

    let debitTotal = BigInt(0);
    let creditTotal = BigInt(0);

    for (const p of params.postings) {
      if (p.amountScaled <= BigInt(0)) {
        throw new Error("Amount must be strictly positive BigInt.");
      }
      if (p.direction === "DEBIT") {
        debitTotal += p.amountScaled;
      } else {
        creditTotal += p.amountScaled;
      }
    }

    // Rule 1: Balanced
    if (debitTotal !== creditTotal) {
      throw new Error(
        `Unbalanced transaction: debits=${debitTotal.toString()} !== credits=${creditTotal.toString()}`
      );
    }

    // Rule 2 & 5: Atomic staged build with monotonic seqIds before committing
    let cursor = this.nextSeq;
    const staged: LedgerEntry[] = params.postings.map((p) => {
      const entry: LedgerEntry = Object.freeze({
        seqId: cursor,
        txGroupId: params.txGroupId,
        accountCode: p.accountCode,
        direction: p.direction,
        amountScaled: p.amountScaled,
        eventType: params.eventType,
        actorRole: params.actorRole,
        referenceId: params.referenceId,
        reversalOfSeq: params.reversalOfSeq ?? null,
      });
      cursor += BigInt(1);
      return entry;
    });

    // Atomic commit
    this.entries = [...this.entries, ...staged];
    this.nextSeq = cursor;
    return staged;
  }

  /**
   * Rule 4: Reversals append compensating rows — never mutate or delete posted rows
   */
  public reverseTransaction(
    targetTxGroupId: string,
    actorRole: string,
    newTxGroupId: string
  ): readonly LedgerEntry[] {
    const originals = this.entries.filter((e) => e.txGroupId === targetTxGroupId);
    if (originals.length === 0) {
      throw new Error(`No transaction found for txGroupId=${targetTxGroupId}`);
    }

    const compensating: LedgerPostingInput[] = originals.map((orig) => ({
      accountCode: orig.accountCode,
      direction: orig.direction === "DEBIT" ? "CREDIT" : "DEBIT",
      amountScaled: orig.amountScaled,
    }));

    return this.postTransaction({
      txGroupId: newTxGroupId,
      eventType: `REVERSAL:${originals[0].eventType}`,
      actorRole,
      referenceId: originals[0].referenceId,
      postings: compensating,
      reversalOfSeq: originals[0].seqId,
    });
  }
}