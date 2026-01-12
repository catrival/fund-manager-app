import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTableModule } from '@angular/material/table';
import { ERROR_MESSAGES } from '@constants/error-messages.constant';
import { TransactionType } from '@models/enums/transaction-type.enum';
import { CurrencyPipe } from '@pipes/currency-pipe';
import { TransactionService } from '@services/transaction/transaction-service';
import { fundStore } from '@store/fund.store';

@Component({
  selector: 'app-transaction-table',
  imports: [MatTableModule, DatePipe, CurrencyPipe],
  templateUrl: './transaction-table.html',
  styleUrl: './transaction-table.css',
})
export class TransactionTable {
  /** Signal with the list of transactions from the store */
  transactions = fundStore.transactions;

  /** Loading state signal for transactions */
  isLoadingTransactions = signal(true);

  /** Columns displayed in the table for transactions. */
  displayedColumnsTransactions: string[] = [
    'id',
    'fundName',
    'fundId',
    'type',
    'amount',
    'date',
    'notification',
  ];

  /** Possible types of transactions on a fund. */
  transactionType = TransactionType;

  /** Event emitted when cancel button is clicked */
  openSnackBar = output<{ message: string; type: 'success' | 'error' }>();

  /** Inject TransactionService using Angular's inject function */
  private transactionService = inject(TransactionService);

  /** Inject DestroyRef for automatic cleanup */
  private readonly destroyRef = inject(DestroyRef);

  /** On component init, fetch transactions and sync with store. */
  ngOnInit(): void {
    this.getTransactions();
  }

  /** Fetches transactions from the TransactionService and loads them into the store. */
  private getTransactions(): void {
    this.isLoadingTransactions.set(true);
    this.transactionService
      .getTransactions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (transactions) => {
          fundStore.loadTransactions(transactions);
          this.isLoadingTransactions.set(false);
        },
        error: (error) => {
          const errorMsg = error?.message || JSON.stringify(error);
          this.openSnackBar.emit({
            message: `${ERROR_MESSAGES.LOAD_TRANSACTIONS_ERROR}. ${errorMsg}`,
            type: 'error',
          });
          this.isLoadingTransactions.set(false);
        },
      });
  }
}
