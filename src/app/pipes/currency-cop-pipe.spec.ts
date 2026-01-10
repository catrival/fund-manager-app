import { CurrencyCopPipe } from './currency-cop-pipe';

describe('CurrencyCopPipe', () => {
  it('create an instance', () => {
    const pipe = new CurrencyCopPipe();
    expect(pipe).toBeTruthy();
  });

  it('should format number as COP currency', () => {
    const pipe = new CurrencyCopPipe();
    expect(pipe.transform(75000)).toBe('COP $75.000');
    expect(pipe.transform(1234567)).toBe('COP $1.234.567');
  });

  it('should return empty string for non-number', () => {
    const pipe = new CurrencyCopPipe();
    expect(pipe.transform('texto')).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
