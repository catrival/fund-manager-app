import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FundList } from './fund-list';
import { FundService } from '@services/fund/fund-service';
import { NotificationDialogService } from '@services/notification-dialog/notification-dialog-service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';
import { MOCK_FUNDS } from '@mocks/fund.mock';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { fundStore } from '@store/fund.store';

describe('FundList', () => {
  let component: FundList;
  let fixture: ComponentFixture<FundList>;
  let fundService: FundService;
  let notificationDialogService: NotificationDialogService;
  let matSnackBar: MatSnackBar;

  beforeEach(async () => {
    // Reset store before each test
    fundStore.reset();

    await TestBed.configureTestingModule({
      imports: [FundList],
      providers: [
        {
          provide: FundService,
          useValue: {
            getFunds: vi.fn().mockReturnValue(of(MOCK_FUNDS)),
            subscribeFund: vi.fn().mockReturnValue(of({ success: true, message: 'Subscribed' })),
            cancelSubscription: vi
              .fn()
              .mockReturnValue(of({ success: true, message: 'Cancelled' })),
          },
        },
        {
          provide: NotificationDialogService,
          useValue: {
            openNotificationDialog: vi.fn().mockReturnValue(of(NotificationMethod.EMAIL)),
          },
        },
        {
          provide: MatSnackBar,
          useValue: {
            openFromComponent: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FundList);
    component = fixture.componentInstance;
    fundService = TestBed.inject(FundService);
    notificationDialogService = TestBed.inject(NotificationDialogService);
    matSnackBar = TestBed.inject(MatSnackBar);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load funds on init', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(fundService.getFunds).toHaveBeenCalled();
    });

    it('should set isLoadingFunds to true initially', () => {
      expect(component.isLoadingFunds()).toBe(true);
    });

    it('should set isLoadingFunds to false after loading', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(component.isLoadingFunds()).toBe(false);
    });

    it('should load funds into store', async () => {
      component.ngOnInit();
      await fixture.whenStable();

      expect(fundStore.funds()).toEqual(MOCK_FUNDS);
    });

    it('should handle error when loading funds fails', async () => {
      const errorMessage = 'Network error';
      vi.spyOn(fundService, 'getFunds').mockReturnValue(throwError(() => new Error(errorMessage)));

      component.ngOnInit();
      await fixture.whenStable();

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
      expect(component.isLoadingFunds()).toBe(false);
    });
  });

  describe('openDialog', () => {
    it('should open notification dialog', () => {
      component.openDialog(MOCK_FUNDS[0]);
      expect(notificationDialogService.openNotificationDialog).toHaveBeenCalled();
    });

    it('should subscribe after dialog closes with result', async () => {
      const subscribeSpy = vi.spyOn(component, 'subscribe');
      component.openDialog(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(subscribeSpy).toHaveBeenCalledWith(MOCK_FUNDS[0]);
    });

    it('should set notification method from dialog result', async () => {
      vi.spyOn(notificationDialogService, 'openNotificationDialog').mockReturnValue(
        of(NotificationMethod.SMS)
      );

      component.openDialog(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(component.currentNotification).toBe(NotificationMethod.SMS);
    });

    it('should not subscribe if dialog is cancelled', async () => {
      vi.spyOn(notificationDialogService, 'openNotificationDialog').mockReturnValue(of(undefined));
      const subscribeSpy = vi.spyOn(component, 'subscribe');

      component.openDialog(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(subscribeSpy).not.toHaveBeenCalled();
    });
  });

  describe('subscribe', () => {
    beforeEach(() => {
      fundStore.reset();
    });

    it('should call fundService.subscribeFund', async () => {
      component.currentNotification = NotificationMethod.EMAIL;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundService.subscribeFund).toHaveBeenCalledWith(
        MOCK_FUNDS[0].id,
        expect.any(String),
        NotificationMethod.EMAIL
      );
    });

    it('should show snack bar on successful subscription', async () => {
      component.currentNotification = NotificationMethod.EMAIL;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
    });

    it('should update store balance on successful subscription', async () => {
      const initialBalance = fundStore.balance();
      component.currentNotification = NotificationMethod.EMAIL;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundStore.balance()).toBe(initialBalance - MOCK_FUNDS[0].minAmount);
    });

    it('should add fund to subscriptions in store', async () => {
      component.currentNotification = NotificationMethod.EMAIL;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundStore.subscriptions()).toContain(MOCK_FUNDS[0].id);
    });

    it('should show error when balance is insufficient', () => {
      const expensiveFund = { ...MOCK_FUNDS[0], minAmount: 1000000 };
      component.subscribe(expensiveFund);

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
    });

    it('should handle error from service', async () => {
      const errorMessage = 'Service error';
      vi.spyOn(fundService, 'subscribeFund').mockReturnValue(
        throwError(() => new Error(errorMessage))
      );

      component.currentNotification = NotificationMethod.EMAIL;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
      expect(component.isSubscribing().get(MOCK_FUNDS[0].id)).toBeUndefined();
    });

    it('should handle subscription with SMS notification', async () => {
      component.currentNotification = NotificationMethod.SMS;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundService.subscribeFund).toHaveBeenCalledWith(
        MOCK_FUNDS[0].id,
        expect.any(String),
        NotificationMethod.SMS
      );
    });

    it('should create transaction in store', async () => {
      const initialTransactionCount = fundStore.transactions().length;
      component.currentNotification = NotificationMethod.EMAIL;
      component.subscribe(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundStore.transactions().length).toBe(initialTransactionCount + 1);
    });
  });

  describe('cancel', () => {
    beforeEach(async () => {
      fundStore.reset();
      fundStore.subscribe(MOCK_FUNDS[0], NotificationMethod.EMAIL);
    });

    it('should call fundService.cancelSubscription', async () => {
      component.cancel(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundService.cancelSubscription).toHaveBeenCalledWith(
        MOCK_FUNDS[0].id,
        expect.any(String)
      );
    });

    it('should show snack bar on successful cancellation', async () => {
      component.cancel(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
    });

    it('should refund balance on cancellation', async () => {
      const balanceBeforeCancel = fundStore.balance();
      component.cancel(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundStore.balance()).toBe(balanceBeforeCancel + MOCK_FUNDS[0].minAmount);
    });

    it('should remove fund from subscriptions', async () => {
      component.cancel(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundStore.subscriptions()).not.toContain(MOCK_FUNDS[0].id);
    });

    it('should handle error from service', async () => {
      const errorMessage = 'Service error';
      vi.spyOn(fundService, 'cancelSubscription').mockReturnValue(
        throwError(() => new Error(errorMessage))
      );

      component.cancel(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
      expect(component.isCancelling().get(MOCK_FUNDS[0].id)).toBeUndefined();
    });

    it('should create cancel transaction in store', async () => {
      const initialTransactionCount = fundStore.transactions().length;
      component.cancel(MOCK_FUNDS[0]);
      await fixture.whenStable();

      expect(fundStore.transactions().length).toBe(initialTransactionCount + 1);
    });
  });

  describe('openSnackBar', () => {
    it('should open snack bar with message', () => {
      const message = 'Test message';
      component.openSnackBar(message);

      expect(matSnackBar.openFromComponent).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: expect.objectContaining({ message }),
        })
      );
    });

    it('should open snack bar with error type by default', () => {
      component.openSnackBar('Error');

      expect(matSnackBar.openFromComponent).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: expect.objectContaining({ type: 'error' }),
        })
      );
    });

    it('should open snack bar with success type', () => {
      component.openSnackBar('Success', 'success');

      expect(matSnackBar.openFromComponent).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: expect.objectContaining({ type: 'success' }),
        })
      );
    });

    it('should set correct duration', () => {
      component.openSnackBar('Test');

      expect(matSnackBar.openFromComponent).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          duration: component.durationInSeconds * 1000,
        })
      );
    });
  });

  describe('Effect - Error Handling', () => {
    it('should show snackbar when store error is set', async () => {
      fundStore.error.set('Test error message');
      fixture.detectChanges();
      await fixture.whenStable();

      expect(matSnackBar.openFromComponent).toHaveBeenCalled();
    });

    it('should clear error after showing snackbar', async () => {
      fundStore.error.set('Test error');
      fixture.detectChanges();
      await fixture.whenStable();

      expect(fundStore.error()).toBeNull();
    });
  });
});
