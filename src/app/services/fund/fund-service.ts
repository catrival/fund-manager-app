import { Injectable } from '@angular/core';
import { Fund, FundCategory } from '../../models/fund.model';
import { delay, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FundService {
  /**
   * Gets all the funds from the API.
   * @returns The list of all funds.
   */
  getFunds(): Observable<Fund[]> {
    const mockStationData: Fund[] = [
      { id: 1, name: 'FPV_BTG_PACTUAL_RECAUDADORA', minAmount: 75000, category: FundCategory.FPV },
      { id: 2, name: 'FPV_BTG_PACTUAL_ECOPETROL', minAmount: 125000, category: FundCategory.FPV },
      { id: 3, name: 'DEUDAPRIVADA', minAmount: 50000, category: FundCategory.FIC },
      { id: 4, name: 'FDO-ACCIONES', minAmount: 250000, category: FundCategory.FIC },
      { id: 5, name: 'FPV_BTG_PACTUAL_DINAMICA', minAmount: 100000, category: FundCategory.FPV },
    ];
    return of(mockStationData).pipe(delay(1000));
  }
}
