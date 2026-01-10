import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NotificationMethod } from '../../../models/transaction.model';

@Component({
  selector: 'app-notification-dialog',
  imports: [MatDialogModule, MatButtonModule, MatSelectModule, MatFormFieldModule],
  templateUrl: './notification-dialog.html',
  styleUrl: './notification-dialog.css',
})
export class NotificationDialog {
  notificationMethod = NotificationMethod;
  notification: NotificationMethod = NotificationMethod.EMAIL;
}
