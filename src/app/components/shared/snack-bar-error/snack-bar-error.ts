import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

@Component({
  selector: 'app-snack-bar-error',
  imports: [MatFormFieldModule, FormsModule, MatInputModule, MatButtonModule],
  templateUrl: './snack-bar-error.html',
  styleUrl: './snack-bar-error.css',
})
export class SnackBarError {
  /** Reference to the snack bar instance. */
  snackBarRef = inject(MatSnackBarRef<SnackBarError>);
  /** Data passed to the snack bar, typically the error message. */
  data = inject(MAT_SNACK_BAR_DATA);
}
