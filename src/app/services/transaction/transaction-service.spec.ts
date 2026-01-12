import { TestBed } from '@angular/core/testing';
import { TransactionService } from './transaction-service';
import { Transaction } from '@models/transaction.model';
import { lastValueFrom, Observable } from 'rxjs';
import { MOCK_TRANSACTIONS } from '@mocks/transaction.mock';

describe('TransactionService', () => {
  let service: TransactionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransactionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTransactions', () => {
    let transactions$: Observable<Transaction[]>;

    beforeEach(() => {
      transactions$ = service.getTransactions();
    });

    it('should return an observable of transactions', async () => {
      const transactions = await lastValueFrom(transactions$);
      expect(transactions).toEqual(MOCK_TRANSACTIONS);
      expect(Array.isArray(transactions)).toBe(true);
    });

    it('should return all mock transactions', async () => {
      const transactions = await lastValueFrom(service.getTransactions());
      expect(transactions.length).toBe(MOCK_TRANSACTIONS.length);
    });

    it('should return transactions with correct structure', async () => {
      const transactions = await lastValueFrom(service.getTransactions());
      transactions.forEach((transaction) => {
        expect(transaction).toHaveProperty('id');
        expect(transaction).toHaveProperty('fundId');
        expect(transaction).toHaveProperty('fundName');
        expect(transaction).toHaveProperty('type');
        expect(transaction).toHaveProperty('amount');
        expect(transaction).toHaveProperty('date');
      });
    });
  });
});
