import { signal } from '@angular/core';
import { Fund } from '../models/fund.model';
import { NotificationMethod, Transaction } from '../models/transaction.model';
import { TransactionType } from '../models/enums/transaction-type.enum';

/** Initial balance of the user. */
const INITIAL_BALANCE = 500000;

export const fundStore = {
  // === STATE ===
  /** Current user balance */
  balance: signal(INITIAL_BALANCE),
  /** List of available funds */
  funds: signal<Fund[]>([]),
  /** IDs of subscribed funds */
  subscriptions: signal<number[]>([]),
  /** List of performed transactions */
  transactions: signal<Transaction[]>([]),
  /** Error message for UI feedback */
  error: signal<string | null>(null),

  // === ACTIONS ===
  /** Loads the list of funds into the store. */
  loadFunds(funds: Fund[]) {
    this.funds.set(funds);
  },

  /** Subscribes the user to a fund if balance is sufficient.
   * Updates balance, subscriptions and error state.
   */
  subscribe(fund: Fund, notification: NotificationMethod) {
    if (this.balance() < fund.minAmount) {
      this.error.set('Insufficient balance to subscribe to the fund.');
      return;
    }

    this.balance.update((b) => b - fund.minAmount);
    this.subscriptions.update((s) => [...s, fund.id]);
    this.transactions.update((t) => [
      ...t,
      {
        fundId: fund.id,
        fundName: fund.name,
        type: TransactionType.SUBSCRIBE,
        amount: fund.minAmount,
        date: new Date(),
        notification,
      } as Transaction,
    ]);

    this.error.set(null);
    // eslint-disable-next-line no-console
    console.log(`Subscribed to fund ${fund.name} with notification via ${notification}`);
  },

  /** Cancel the subscription to a fund and refund the current balance. */
  cancel(fund: Fund) {
    this.balance.update((b) => b + fund.minAmount);
    this.subscriptions.update((s) => s.filter((id) => id !== fund.id));
    this.transactions.update((t) => [
      ...t,
      {
        fundId: fund.id,
        fundName: fund.name,
        type: TransactionType.CANCEL,
        amount: fund.minAmount,
        date: new Date(),
      } as Transaction,
    ]);
  },
};
