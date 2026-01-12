import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Fund } from '@models/fund.model';

/**
 * Component for displaying fund action buttons (subscribe/cancel).
 * Handles the UI for fund subscription and cancellation actions.
 */
@Component({
  selector: 'app-fund-actions',
  imports: [MatButton],
  templateUrl: './fund-actions.html',
  styleUrl: './fund-actions.css',
})
export class FundActions {
  /** The fund being displayed. */
  fund = input.required<Fund>();

  /** Whether the fund is subscribed. */
  isSubscribed = input.required<boolean>();

  /** Whether a subscribe/cancel operation is in progress */
  isLoading = input.required<boolean>();

  /** Event emitted when subscribe button is clicked. */
  subscribe = output<void>();

  /** Event emitted when cancel button is clicked. */
  cancel = output<void>();
}
