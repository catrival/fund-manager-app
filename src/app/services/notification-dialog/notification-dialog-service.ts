import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import {
  NotificationDialog,
  NotificationDialogResult,
} from '@components/shared/notification-dialog/notification-dialog';

/**
 * Service to handle notification dialog operations.
 * Encapsulates the logic for opening and managing notification selection dialogs.
 */
@Injectable({
  providedIn: 'root',
})
export class NotificationDialogService {
  /** Inject MatDialog for opening dialogs. */
  private readonly dialog = inject(MatDialog);

  /**
   * Opens the notification and amount selection dialog.
   * @param minAmount The minimum investment amount for the fund.
   * @returns Observable that emits the dialog result or undefined if dismissed.
   */
  openNotificationDialog(minAmount: number): Observable<NotificationDialogResult | undefined> {
    const dialogRef = this.dialog.open(NotificationDialog, {
      data: { minAmount },
      width: '400px',
    });
    return dialogRef.afterClosed();
  }
}
