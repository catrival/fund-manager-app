import { FundCategory } from './enums/fund-category.enum';

/** Represents a fund with its basic information. */
export interface Fund {
  /* Unique identifier for the fund. */
  id: number;
  /* Name of the fund. */
  name: string;
  /* Minimum investment amount. */
  minAmount: number;
  /* Fund category type. */
  category: FundCategory;
}
