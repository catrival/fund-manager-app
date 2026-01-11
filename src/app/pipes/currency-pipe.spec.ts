import { CurrencyPipe } from './currency-pipe';

describe('CurrencyPipe', () => {
  it('create an instance', () => {
    const pipe = new CurrencyPipe();
    expect(pipe).toBeTruthy();
  });

  it('should format number as COP currency by default', () => {
    const pipe = new CurrencyPipe();
    expect(pipe.transform(75000)).toBe('COP $75.000');
    expect(pipe.transform(1234567)).toBe('COP $1.234.567');
  });

  it('should format number as USD currency', () => {
    const pipe = new CurrencyPipe();
    expect(pipe.transform(75000, 'USD')).toBe('USD $75,000');
    expect(pipe.transform(1234567, 'USD')).toBe('USD $1,234,567');
  });

  it('should return empty string for non-number', () => {
    const pipe = new CurrencyPipe();
    expect(pipe.transform('texto')).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return empty string for invalid currency', () => {
    const pipe = new CurrencyPipe();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(pipe.transform(75000, 'INVALID' as any)).toBe('');
  });
});
