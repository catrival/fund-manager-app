import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TransactionTable } from './transaction-table';
import { TransactionService } from '@services/transaction/transaction-service';
import { of, throwError } from 'rxjs';
import { MOCK_TRANSACTIONS } from '@mocks/transaction.mock';
import { fundStore } from '@store/fund.store';

describe('TransactionTable', () => {
  let component: TransactionTable;
  let fixture: ComponentFixture<TransactionTable>;
  let transactionService: TransactionService;

  beforeEach(async () => {
    // Reset store before each test.
    fundStore.reset();

    await TestBed.configureTestingModule({
      imports: [TransactionTable],
      providers: [
        {
          provide: TransactionService,
          useValue: {
            getTransactions: vi.fn().mockReturnValue(of(MOCK_TRANSACTIONS)),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionTable);
    component = fixture.componentInstance;
    transactionService = TestBed.inject(TransactionService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load transactions on init', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(transactionService.getTransactions).toHaveBeenCalled();
    });

    it('should set isLoadingTransactions to true initially', () => {
      expect(component.isLoadingTransactions()).toBe(true);
    });

    it('should set isLoadingTransactions to false after loading', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(component.isLoadingTransactions()).toBe(false);
    });

    it('should load transactions into store', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(fundStore.transactions()).toEqual(MOCK_TRANSACTIONS);
    });
  });

  describe('getTransactions', () => {
    it('should call transactionService.getTransactions', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(transactionService.getTransactions).toHaveBeenCalled();
    });

    it('should load transactions from service', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(component.transactions()).toBeDefined();
      expect(component.transactions().length).toBeGreaterThanOrEqual(0);
    });

    it('should emit snack bar event on error', async () => {
      const errorMessage = 'Test error';
      vi.spyOn(transactionService, 'getTransactions').mockReturnValue(
        throwError(() => new Error(errorMessage))
      );

      const emitSpy = vi.spyOn(component.openSnackBar, 'emit');
      component.ngOnInit();
      await fixture.whenStable();

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
        })
      );
    });

    it('should set isLoadingTransactions to false on error', async () => {
      vi.spyOn(transactionService, 'getTransactions').mockReturnValue(
        throwError(() => new Error('Test error'))
      );

      component.ngOnInit();
      await fixture.whenStable();

      expect(component.isLoadingTransactions()).toBe(false);
    });

    it('should include error message in snack bar event', async () => {
      const errorMessage = 'Network error';
      vi.spyOn(transactionService, 'getTransactions').mockReturnValue(
        throwError(() => new Error(errorMessage))
      );

      const emitSpy = vi.spyOn(component.openSnackBar, 'emit');
      component.ngOnInit();
      await fixture.whenStable();

      expect(emitSpy).toHaveBeenCalled();
      const emittedData = emitSpy.mock.calls[0][0];
      expect(emittedData.message).toContain(errorMessage);
    });
  });

  describe('Signals and Properties', () => {
    it('should have correct displayedColumnsTransactions', () => {
      const expectedColumns = [
        'id',
        'fundName',
        'fundId',
        'type',
        'amount',
        'date',
        'notification',
      ];
      expect(component.displayedColumnsTransactions).toEqual(expectedColumns);
    });

    it('should expose transactionType enum', () => {
      expect(component.transactionType).toBeDefined();
      expect(component.transactionType.SUBSCRIBE).toBe('SUBSCRIBE');
      expect(component.transactionType.CANCEL).toBe('CANCEL');
    });

    it('should have output event emitter', () => {
      expect(component.openSnackBar).toBeDefined();
    });

    it('should expose transactions signal from store', () => {
      expect(component.transactions()).toBeDefined();
      expect(Array.isArray(component.transactions())).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle service errors correctly', async () => {
      const errorMessage = 'Failed to load transactions';
      vi.spyOn(transactionService, 'getTransactions').mockReturnValue(
        throwError(() => new Error(errorMessage))
      );

      const emitSpy = vi.spyOn(component.openSnackBar, 'emit');
      component.ngOnInit();
      await fixture.whenStable();

      expect(emitSpy).toHaveBeenCalled();
      const emittedData = emitSpy.mock.calls[0][0];
      expect(emittedData.type).toBe('error');
    });

    it('should include error message in snack bar event', async () => {
      const errorMessage = 'Network error';
      vi.spyOn(transactionService, 'getTransactions').mockReturnValue(
        throwError(() => new Error(errorMessage))
      );

      const emitSpy = vi.spyOn(component.openSnackBar, 'emit');
      component.ngOnInit();
      await fixture.whenStable();

      const emittedData = emitSpy.mock.calls[0][0];
      expect(emittedData.message).toContain(errorMessage);
    });

    it('should handle null error', async () => {
      vi.spyOn(transactionService, 'getTransactions').mockReturnValue(throwError(() => null));

      const emitSpy = vi.spyOn(component.openSnackBar, 'emit');
      component.ngOnInit();
      await fixture.whenStable();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('Component Rendering', () => {
    it('should display transactions table', async () => {
      component.ngOnInit();
      await fixture.whenStable();
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const table = compiled.querySelector('table');
      expect(table).toBeTruthy();
    });
  });
});
