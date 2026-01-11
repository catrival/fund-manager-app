import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
import { SnackBarData } from '@models/snack-bar-data.model';

@Component({
  selector: 'app-snack-bar',
  imports: [CommonModule, MatFormFieldModule, FormsModule, MatInputModule, MatButtonModule],
  templateUrl: './snack-bar.html',
  styleUrl: './snack-bar.css',
})
export class SnackBar {
  /** Reference to the snack bar instance. */
  snackBarRef = inject(MatSnackBarRef<SnackBar>);

  /** Data passed to the snack bar, including message and type. */
  data = inject<SnackBarData>(MAT_SNACK_BAR_DATA);

  /** The type of message ('error' or 'success'). */
  type = computed(() => this.data?.type || 'error');

  /** The message to be displayed in the snack bar. */
  message = computed(() => this.data?.message || 'Ha ocurrido un error');

  /** Whether the message type is 'error'. */
  isError = computed(() => this.type() === 'error');

  /** Whether the message type is 'success'. */
  isSuccess = computed(() => this.type() === 'success');
}
