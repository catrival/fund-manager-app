import { signal } from '@angular/core';
import { Fund } from '@models/fund.model';
import { Transaction } from '@models/transaction.model';
import { TransactionType } from '@models/enums/transaction-type.enum';
import { NotificationMethod } from '@models/enums/notification-method.enum';

/** Initial balance of the user. */
const INITIAL_BALANCE = 500000;

/** Type-safe fund store for managing application state. */
class FundStore {
  // === STATE ===
  /** Current user balance */
  readonly balance = signal(INITIAL_BALANCE);

  /** List of available funds */
  readonly funds = signal<Fund[]>([]);

  /** IDs of subscribed funds */
  readonly subscriptions = signal<number[]>([]);

  /** List of performed transactions */
  readonly transactions = signal<Transaction[]>([]);

  /** Error message for UI feedback */
  readonly error = signal<string | null>(null);

  // === ACTIONS ===
  /**
   * Loads the list of funds into the store.
   * @param funds The funds to load.
   */
  loadFunds(funds: Fund[]): void {
    this.funds.set(funds);
  }

  /**
   * Loads the list of transactions into the store.
   * @param transactions The transactions to load.
   */
  loadTransactions(transactions: Transaction[]): void {
    this.transactions.set(transactions);
  }

  /**
   * Subscribes the user to a fund if balance is sufficient.
   * Updates balance, subscriptions and error state.
   * @param fund The fund to subscribe to.
   * @param amount The investment amount (must be >= fund.minAmount).
   * @param notification The notification method selected.
   * @returns true if subscription was successful, false otherwise.
   */
  subscribe(fund: Fund, amount: number, notification: NotificationMethod): boolean {
    if (this.balance() < amount) {
      this.error.set('Saldo insuficiente para suscribirse al fondo.');
      return false;
    }

    this.balance.update((b) => b - amount);
    this.subscriptions.update((s) => [...s, fund.id]);
    this.addTransaction(fund, TransactionType.SUBSCRIBE, -amount, notification);
    this.error.set(null);

    return true;
  }

  /**
   * Cancels the subscription to a fund and refunds the balance.
   * @param fund The fund to cancel subscription from.
   * @returns true if cancellation was successful, false otherwise.
   */
  cancel(fund: Fund): boolean {
    if (!this.subscriptions().includes(fund.id)) {
      this.error.set('No estás suscrito a este fondo.');
      return false;
    }

    this.balance.update((b) => b + fund.minAmount);
    this.subscriptions.update((s) => s.filter((id) => id !== fund.id));
    this.addTransaction(fund, TransactionType.CANCEL, fund.minAmount, NotificationMethod.EMAIL);
    this.error.set(null);

    return true;
  }

  /**
   * Helper method to add a transaction to the store.
   * @param fund The fund for the transaction.
   * @param type The type of transaction.
   * @param amount The amount involved.
   * @param notification The notification method.
   */
  private addTransaction(
    fund: Fund,
    type: TransactionType,
    amount: number,
    notification: NotificationMethod
  ): void {
    this.transactions.update((t) => [
      ...t,
      {
        id: t.length + 1,
        fundId: fund.id,
        fundName: fund.name,
        type,
        amount,
        date: new Date(),
        notification,
      } as Transaction,
    ]);
  }

  /**
   * Clears all state (useful for logout or reset).
   */
  reset(): void {
    this.balance.set(INITIAL_BALANCE);
    this.funds.set([]);
    this.subscriptions.set([]);
    this.transactions.set([]);
    this.error.set(null);
  }
}

/** Singleton instance of the fund store */
export const fundStore = new FundStore();
