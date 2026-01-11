import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { fundStore } from '@store/fund.store';
import { FundService } from '@services/fund/fund-service';
import { MatTableModule } from '@angular/material/table';
import { MatButton } from '@angular/material/button';
import { CurrencyPipe } from '@pipes/currency-pipe';
import { Fund } from '@models/fund.model';
import { MatDialog } from '@angular/material/dialog';
import { NotificationDialog } from '@components/shared/notification-dialog/notification-dialog';
import { NotificationMethod } from '@models/transaction.model';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBar } from '@components/shared/snack-bar/snack-bar';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-fund-list',
  imports: [MatTableModule, MatButton, CurrencyPipe, MatTabsModule, DatePipe],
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

  /** Current balance from the store. */
  currentBalance = fundStore.balance;

  /** Inject FundService using Angular's inject function */
  private fundService = inject(FundService);

  /** Inject MatDialog for opening dialogs. */
  private readonly dialog = inject(MatDialog);

  /** Inject MatSnackBar for displaying snack bar notifications. */
  private readonly snackBar = inject(MatSnackBar);

  // === Component Properties ===
  /** Loading state signal */
  isLoading = signal(true);

  /** Selected notification method. */
  currentNotification: NotificationMethod = NotificationMethod.EMAIL;

  /** Duration in seconds for the snackbar. */
  durationInSeconds = 3;

  /** Columns displayed in the table for funds. */
  displayedColumnsFunds: string[] = ['id', 'name', 'minAmount', 'category', 'actions'];

  /** Columns displayed in the table for transactions. */
  displayedColumnsTransactions: string[] = [
    'fundId',
    'fundName',
    'type',
    'amount',
    'date',
    'notification',
  ];

  constructor() {
    // Effect to react to error changes and show snackbar.
    effect(() => {
      const errorMessage = this.error();
      if (errorMessage) {
        this.openSnackBar(errorMessage);
        // Clear the error after showing the snackbar.
        fundStore.error.set(null);
      }
    });
  }

  /** On component init, fetch funds and sync with store */
  ngOnInit(): void {
    this.getFunds();
  }

  /** Opens the notification dialog for a selected fund. */
  openDialog(fund: Fund): void {
    const dialogRef = this.dialog.open(NotificationDialog);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.currentNotification = result;
        this.subscribe(fund);
        this.openSnackBar(`Suscripción al fondo ${fund.name} realizada con éxito.`, 'success');
      }
    });
  }

  /** Subscribes to the current fund with the selected notification method.
   * @param fund The fund to subscribe to.
   */
  subscribe(fund: Fund): void {
    fundStore.subscribe(fund, this.currentNotification);
  }

  /** Cancels the subscription to a given fund.
   * @param fund The fund to cancel the subscription for.
   */
  cancel(fund: Fund): void {
    fundStore.cancel(fund);
  }

  /** Fetches funds from the FundService and loads them into the store. */
  private getFunds(): void {
    this.isLoading.set(true);
    this.fundService.getFunds().subscribe((funds) => {
      fundStore.loadFunds(funds);
      this.isLoading.set(false);
    });
  }

  /** Opens a snackbar to display messages.
   * @param message The message to display.
   * @param type The type of message ('error' or 'success').
   */
  private openSnackBar(message: string, type: 'error' | 'success' = 'error'): void {
    this.snackBar.openFromComponent(SnackBar, {
      duration: this.durationInSeconds * 1000,
      data: { message, type },
    });
  }
}
