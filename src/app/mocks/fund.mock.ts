import { FundCategory } from '@models/enums/fund-category.enum';
import { Fund } from '@models/fund.model';

/** Mock funds for testing purposes. */
export const MOCK_FUNDS: Fund[] = [
  { id: 1, name: 'FPV_BTG_PACTUAL_RECAUDADORA', minAmount: 75000, category: FundCategory.FPV },
  { id: 2, name: 'FPV_BTG_PACTUAL_ECOPETROL', minAmount: 125000, category: FundCategory.FPV },
  { id: 3, name: 'DEUDAPRIVADA', minAmount: 50000, category: FundCategory.FIC },
  { id: 4, name: 'FDO-ACCIONES', minAmount: 250000, category: FundCategory.FIC },
  { id: 5, name: 'FPV_BTG_PACTUAL_DINAMICA', minAmount: 100000, category: FundCategory.FPV },
];
