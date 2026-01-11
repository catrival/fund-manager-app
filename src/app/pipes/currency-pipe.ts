import { Pipe, PipeTransform } from '@angular/core';

type CurrencyType = 'COP' | 'USD';

/** Configuration for a currency. */
interface CurrencyConfig {
  symbol: string;
  locale: string;
  prefix: string;
}

@Pipe({
  name: 'currency',
})
export class CurrencyPipe implements PipeTransform {
  private readonly currencyConfigs: Record<CurrencyType, CurrencyConfig> = {
    COP: { symbol: '$', locale: 'es-CO', prefix: 'COP' },
    USD: { symbol: '$', locale: 'en-US', prefix: 'USD' },
  };

  /**
   * Transforms a number into currency format
   * @param value The numeric value to format
   * @param currency The currency type (COP, USD). Default: COP
   */
  transform(value: unknown, currency: CurrencyType = 'COP'): string {
    if (typeof value !== 'number') {
      return '';
    }

    const config = this.currencyConfigs[currency];
    if (!config) {
      return '';
    }

    const formattedNumber = value.toLocaleString(config.locale);
    return `${config.prefix} ${config.symbol}${formattedNumber}`;
  }
}
