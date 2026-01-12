import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NotificationMethod } from '@models/enums/notification-method.enum';

@Component({
  selector: 'app-notification-dialog',
  imports: [MatDialogModule, MatButtonModule, MatSelectModule, MatFormFieldModule],
  templateUrl: './notification-dialog.html',
  styleUrl: './notification-dialog.css',
})
export class NotificationDialog {
  /** Expose NotificationMethod enum to the template. */
  notificationMethod = NotificationMethod;
  /** Selected notification method, defaulting to EMAIL. */
  notification: NotificationMethod = NotificationMethod.EMAIL;
}
