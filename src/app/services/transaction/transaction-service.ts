import { Injectable } from '@angular/core';
import { Transaction } from '@models/transaction.model';
import { Observable, of, delay } from 'rxjs';
import { MOCK_TRANSACTIONS } from '@mocks/transaction.mock';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  /**
   * Gets all the transactions from the API.
   * @returns The list of all transactions.
   */
  getTransactions(): Observable<Transaction[]> {
    return of(MOCK_TRANSACTIONS).pipe(delay(1000));
  }
}
