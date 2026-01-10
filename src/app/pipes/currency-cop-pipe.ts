import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyCop',
})
export class CurrencyCopPipe implements PipeTransform {
  /**
   * Transforms a number into Colombian Peso format: COP $75.000
   * @param value The numeric value to format
   */
  transform(value: unknown): string {
    if (typeof value !== 'number') {
      return '';
    }
    return 'COP $' + value.toLocaleString('es-CO');
  }
}
