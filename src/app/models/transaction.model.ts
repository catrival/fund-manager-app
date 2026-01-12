import { NotificationMethod } from './enums/notification-method.enum';
import { TransactionType } from './enums/transaction-type.enum';

/** Represents a transaction performed on an investment fund. */
export interface Transaction {
  /** Unique identifier of the transaction. */
  id: number;
  /** Unique identifier of the fund. */
  fundId: number;
  /** Name of the fund associated with the transaction. */
  fundName: string;
  /** Type of transaction performed. */
  type: TransactionType;
  /** Amount involved in the transaction. */
  amount: number;
  /** Date when the transaction was made. */
  date: Date;
  /** Selected notification method. */
  notification?: NotificationMethod;
}
