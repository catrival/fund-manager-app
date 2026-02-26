import { Component, effect, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fundStore } from '@store/fund.store';
import { FundService } from '@services/fund/fund-service';
import { NotificationDialogService } from '@services/notification-dialog/notification-dialog-service';
import { MatTableModule } from '@angular/material/table';
import { CurrencyPipe } from '@pipes/currency-pipe';
import { Fund } from '@models/fund.model';
import { FundActions } from '@components/fund-actions/fund-actions';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBar } from '@components/shared/snack-bar/snack-bar';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '@constants/error-messages.constant';
import { TransactionTable } from '@components/transaction-table/transaction-table';

@Component({
  selector: 'app-fund-list',
  imports: [MatTableModule, CurrencyPipe, MatTabsModule, FundActions, TransactionTable],
  templateUrl: './fund-list.html',
  styleUrl: './fund-list.css',
})
export class FundList implements OnInit {
  /** Signal with the list of funds from the store */
  funds = fundStore.funds;

  /** Signal with the list of subscribed fund IDs from the store */
  subscriptions = fundStore.subscriptions;

  /** Signal with the error message from the store */
  error = fundStore.error;

  /** Current balance from the store. */
  currentBalance = fundStore.balance;

  /** Inject FundService using Angular's inject function */
  private fundService = inject(FundService);

  /** Inject NotificationDialogService for notification selection */
  private notificationDialogService = inject(NotificationDialogService);

  /** Inject MatSnackBar for displaying snack bar notifications. */
  private readonly snackBar = inject(MatSnackBar);

  /** Inject DestroyRef for automatic cleanup */
  private readonly destroyRef = inject(DestroyRef);

  // === Component Properties ===
  /** Loading state signal for funds */
  isLoadingFunds = signal(true);

  /** Loading state for subscribe operations - tracks which funds are being subscribed */
  isSubscribing = signal<Map<number, boolean>>(new Map());

  /** Loading state for cancel operations - tracks which funds are being cancelled */
  isCancelling = signal<Map<number, boolean>>(new Map());

  /** Current user ID - TODO: Replace with actual user ID from authentication service */
  private readonly userId = 'user-001';

  /** Selected notification method. */
  currentNotification: NotificationMethod = NotificationMethod.EMAIL;

  /** Duration in seconds for the snackbar. */
  durationInSeconds = 3;

  /** Columns displayed in the table for funds. */
  displayedColumnsFunds: string[] = ['id', 'name', 'minAmount', 'category', 'actions'];

  /** Whether to show the transaction table tab */
  showTransactionTable = signal(false);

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

  /** On component init, fetch funds, transactions and sync with store. */
  ngOnInit(): void {
    this.getFunds();
  }

  /** Opens the notification dialog for a selected fund. */
  openDialog(fund: Fund): void {
    this.notificationDialogService
      .openNotificationDialog(fund.minAmount)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) {
          this.currentNotification = result.notification;
          this.subscribe(fund, result.amount);
        }
      });
  }

  /** Subscribes to the current fund with the selected notification method and amount.
   * @param fund The fund to subscribe to.
   * @param amount The investment amount.
   */
  subscribe(fund: Fund, amount: number): void {
    // Validate balance before calling the service
    if (this.currentBalance() < amount) {
      this.openSnackBar(ERROR_MESSAGES.INSUFFICIENT_BALANCE, 'error');
      return;
    }

    const notification = this.currentNotification || NotificationMethod.EMAIL;
    this.performFundOperation(
      'subscribe',
      fund,
      () => this.fundService.subscribeFund(fund.id, this.userId, notification),
      () => fundStore.subscribe(fund, amount, notification),
      SUCCESS_MESSAGES.SUBSCRIBE_SUCCESS(fund.name)
    );
  }

  /** Cancels the subscription to a given fund.
   * @param fund The fund to cancel the subscription for.
   */
  cancel(fund: Fund): void {
    this.performFundOperation(
      'cancel',
      fund,
      () => this.fundService.cancelSubscription(fund.id, this.userId),
      () => fundStore.cancel(fund),
      SUCCESS_MESSAGES.CANCEL_SUCCESS(fund.name),
      ERROR_MESSAGES.CANCEL_ERROR
    );
  }

  /**
   * Generic method to handle subscribe/cancel operations.
   * @param operation The type of operation ('subscribe' or 'cancel').
   * @param fund The fund being operated on.
   * @param apiCall The API call function.
   * @param storeAction The store action to perform.
   * @param successMessage The success message to display.
   * @param errorMessage Optional custom error message.
   */
  private performFundOperation(
    operation: 'subscribe' | 'cancel',
    fund: Fund,
    apiCall: () => ReturnType<
      FundService[typeof operation extends 'subscribe' ? 'subscribeFund' : 'cancelSubscription']
    >,
    storeAction: (notification?: NotificationMethod) => boolean,
    successMessage: string,
    errorMessage: string = operation === 'subscribe'
      ? ERROR_MESSAGES.SUBSCRIBE_ERROR
      : ERROR_MESSAGES.CANCEL_ERROR
  ): void {
    // Set loading state
    this.setLoadingState(operation, fund.id, true);

    // Execute API call
    apiCall()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: { success: boolean; message: string }) => {
          if (response.success && storeAction(this.currentNotification)) {
            this.openSnackBar(successMessage, 'success');
          }
          this.setLoadingState(operation, fund.id, false);
        },
        error: (error: Error | null) => {
          const errorMsg = error?.message || JSON.stringify(error);
          this.openSnackBar(`${errorMessage}. ${errorMsg}`, 'error');
          this.setLoadingState(operation, fund.id, false);
        },
      });
  }

  /**
   * Helper method to set/clear loading state for subscribe/cancel operations.
   * @param operation The operation type ('subscribe' or 'cancel').
   * @param fundId The fund ID.
   * @param loading Whether the operation is in progress.
   */
  private setLoadingState(
    operation: 'subscribe' | 'cancel',
    fundId: number,
    loading: boolean
  ): void {
    const isSubscribing = operation === 'subscribe' ? this.isSubscribing : this.isCancelling;
    const loadingMap = operation === 'subscribe' ? this.isSubscribing() : this.isCancelling();
    if (loading) {
      isSubscribing.set(new Map(loadingMap).set(fundId, loading));
    } else {
      const updatedMap = new Map(loadingMap);
      updatedMap.delete(fundId);
      isSubscribing.set(updatedMap);
    }
  }

  /** Opens a snackbar to display messages.
   * @param message The message to display.
   * @param type The type of message ('error' or 'success').
   */
  openSnackBar(message: string, type: 'error' | 'success' = 'error'): void {
    this.snackBar.openFromComponent(SnackBar, {
      duration: this.durationInSeconds * 1000,
      data: { message, type },
    });
  }

  /** Fetches funds from the FundService and loads them into the store. */
  private getFunds(): void {
    this.isLoadingFunds.set(true);
    this.fundService
      .getFunds()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (funds) => {
          fundStore.loadFunds(funds);
          this.isLoadingFunds.set(false);
        },
        error: (error) => {
          const errorMsg = error?.message || JSON.stringify(error);
          this.openSnackBar(`${ERROR_MESSAGES.LOAD_FUNDS_ERROR}. ${errorMsg}`, 'error');
          this.isLoadingFunds.set(false);
        },
      });
  }
}
