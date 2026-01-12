import { NotificationMethod } from '@models/enums/notification-method.enum';
import { TransactionType } from '@models/enums/transaction-type.enum';
import { Transaction } from '@models/transaction.model';

/** Mock transactions for testing purposes. */
export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    fundId: 1,
    fundName: 'FPV_BTG_PACTUAL_RECAUDADORA',
    type: TransactionType.SUBSCRIBE,
    amount: -75000,
    date: new Date(),
    notification: NotificationMethod.EMAIL,
  },
  {
    id: 2,
    fundId: 2,
    fundName: 'FPV_BTG_PACTUAL_ECOPETROL',
    type: TransactionType.CANCEL,
    amount: 125000,
    date: new Date(),
    notification: NotificationMethod.SMS,
  },
];
