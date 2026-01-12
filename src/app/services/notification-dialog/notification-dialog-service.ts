import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { NotificationDialog } from '@components/shared/notification-dialog/notification-dialog';
import { NotificationMethod } from '@models/enums/notification-method.enum';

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
   * Opens the notification method selection dialog.
   * @returns Observable that emits the selected NotificationMethod or null if dismissed.
   */
  openNotificationDialog(): Observable<NotificationMethod | undefined> {
    const dialogRef = this.dialog.open(NotificationDialog);
    return dialogRef.afterClosed();
  }
}
