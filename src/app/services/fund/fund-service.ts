import { Injectable, inject, resource } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Fund } from '@models/fund.model';
import { delay, Observable, of } from 'rxjs';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { API_ENDPOINTS } from '@constants/api-config.constant';

@Injectable({
  providedIn: 'root',
})
export class FundService {
  private readonly httpClient = inject(HttpClient);

  /**
   * rxResource to get funds from the API.
   * Utilizes the new Angular signals features.
   */
  fundsResource = resource({
    loader: () =>
      import('rxjs').then(({ firstValueFrom }) =>
        firstValueFrom(this.httpClient.get<Fund[]>(API_ENDPOINTS.FUNDS))
      ),
  });

  /**
   * Gets all the funds from the API.
   * @returns The list of all funds.
   */
  getFunds(): Observable<Fund[]> {
    return this.httpClient.get<Fund[]>(API_ENDPOINTS.FUNDS);
  }

  /**
   * Subscribes a user to a fund with a specific notification method.
   * @param fundId The ID of the fund to subscribe to.
   * @param userId The ID of the user subscribing.
   * @param notificationMethod The preferred notification method.
   * @returns An observable with the subscription result.
   */
  subscribeFund(
    fundId: number,
    userId: string,
    notificationMethod: NotificationMethod
  ): Observable<{ success: boolean; message: string }> {
    return of({
      success: true,
      message: `Usuario ${userId} suscrito al fondo ${fundId} con notificación por ${notificationMethod}`,
    }).pipe(delay(1000));
  }

  /**
   * Cancels a user's subscription to a fund.
   * @param fundId The ID of the fund to cancel subscription from.
   * @param userId The ID of the user canceling the subscription.
   * @returns An observable with the cancellation result.
   */
  cancelSubscription(
    fundId: number,
    userId: string
  ): Observable<{ success: boolean; message: string }> {
    return of({
      success: true,
      message: `Cancelación del usuario ${userId} al fondo ${fundId}`,
    }).pipe(delay(1000));
  }
}
