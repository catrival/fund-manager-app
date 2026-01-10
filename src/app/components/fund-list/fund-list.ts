import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { fundStore } from '../../store/fund.store';
import { FundService } from '../../services/fund/fund-service';
import { MatTableModule } from '@angular/material/table';
import { MatButton } from '@angular/material/button';
import { CurrencyCopPipe } from '../../pipes/currency-cop-pipe';
import { Fund } from '../../models/fund.model';
import { MatDialog } from '@angular/material/dialog';
import { NotificationDialog } from '../shared/notification-dialog/notification-dialog';
import { NotificationMethod } from '../../models/transaction.model';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBarError } from '../shared/snack-bar-error/snack-bar-error';

@Component({
  selector: 'app-fund-list',
  imports: [MatTableModule, MatButton, CurrencyCopPipe, MatTabsModule],
  templateUrl: './fund-list.html',
  styleUrls: ['./fund-list.css'],
})
export class FundList implements OnInit {
  /** Signal with the list of funds from the store */
  funds = fundStore.funds;

  /** Signal with the list of transactions from the store */
  transactions = fundStore.transactions;

  /** Signal with the list of subscribed fund IDs from the store */
  subscriptions = fundStore.subscriptions;

  /** Signal with the error message from the store */
  error = fundStore.error;

  /** Inject FundService using Angular's inject function */
  private fundService = inject(FundService);
  readonly dialog = inject(MatDialog);
  private _snackBar = inject(MatSnackBar);

  /** Columns displayed in the table. */
  displayedColumns: string[] = ['id', 'name', 'minAmount', 'category', 'actions'];

  /** Columns displayed in the table. */
  displayedColumns2: string[] = ['fundId', 'fundName', 'type', 'amount', 'date', 'notification'];

  /** Selected fund. */
  currentFund!: Fund;

  notification: NotificationMethod = NotificationMethod.EMAIL;

  currentBalance = fundStore.balance;

  durationInSeconds = 5;
  isLoading = signal(true);

  constructor() {
    // Effect para mostrar snackbar automáticamente cuando hay error
    effect(() => {
      const errorMessage = this.error();
      if (errorMessage) {
        this.openSnackBar(errorMessage);
        // Limpiar el error después de mostrarlo
        fundStore.error.set(null);
      }
    });
  }

  openDialog(fund: Fund): void {
    this.currentFund = fund;
    const dialogRef = this.dialog.open(NotificationDialog);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.notification = result;
        this.subscribe();
      }
    });
  }

  subscribe() {
    fundStore.subscribe(this.currentFund, this.notification);
  }

  cancel(fund: Fund) {
    fundStore.cancel(fund);
  }

  /** On component init, fetch funds and sync with store */
  ngOnInit(): void {
    this.isLoading.set(true);
    this.fundService.getFunds().subscribe((funds) => {
      fundStore.loadFunds(funds);
      this.isLoading.set(false);
    });
  }

  openSnackBar(errorMessage: string) {
    this._snackBar.openFromComponent(SnackBarError, {
      duration: this.durationInSeconds * 1000,
      data: { message: errorMessage },
    });
  }
}
