import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { CurrencyPipe } from '@pipes/currency-pipe';

/** Data passed to the notification dialog. */
export interface NotificationDialogData {
  minAmount: number;
}

/** Result returned from the notification dialog. */
export interface NotificationDialogResult {
  notification: NotificationMethod;
  amount: number;
}

@Component({
  selector: 'app-notification-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    CurrencyPipe,
  ],
  templateUrl: './notification-dialog.html',
  styleUrl: './notification-dialog.css',
})
export class NotificationDialog {
  /** Dialog data with minAmount. */
  private readonly data = inject<NotificationDialogData>(MAT_DIALOG_DATA);

  /** Expose NotificationMethod enum to the template. */
  notificationMethod = NotificationMethod;

  /** Selected notification method, defaulting to EMAIL. */
  notification: NotificationMethod = NotificationMethod.EMAIL;

  /** Investment amount, defaults to the fund's minimum. */
  amount: number = this.data.minAmount;

  /** Minimum amount required. */
  minAmount: number = this.data.minAmount;

  /** Whether the entered amount is valid. */
  get isAmountValid(): boolean {
    return this.amount >= this.minAmount;
  }

  /** Result to return when confirming. */
  get dialogResult(): NotificationDialogResult {
    return { notification: this.notification, amount: this.amount };
  }
}
