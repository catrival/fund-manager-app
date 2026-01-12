import { describe, it, expect, beforeEach } from 'vitest';
import { fundStore } from './fund.store';
import { Fund } from '@models/fund.model';
import { FundCategory } from '@models/enums/fund-category.enum';
import { TransactionType } from '@models/enums/transaction-type.enum';
import { NotificationMethod } from '@models/enums/notification-method.enum';

describe('FundStore', () => {
  // Test fund data
  const testFund: Fund = {
    id: 1,
    name: 'Test Fund',
    minAmount: 50000,
    category: FundCategory.FPV,
  };

  const testFund2: Fund = {
    id: 2,
    name: 'Test Fund 2',
    minAmount: 75000,
    category: FundCategory.FIC,
  };

  beforeEach(() => {
    fundStore.reset();
  });

  describe('Initial State', () => {
    it('should have correct initial balance', () => {
      expect(fundStore.balance()).toBe(500000);
    });

    it('should have empty funds array', () => {
      expect(fundStore.funds()).toEqual([]);
    });

    it('should have empty subscriptions', () => {
      expect(fundStore.subscriptions()).toEqual([]);
    });

    it('should have empty transactions', () => {
      expect(fundStore.transactions()).toEqual([]);
    });

    it('should have no error message', () => {
      expect(fundStore.error()).toBeNull();
    });
  });

  describe('loadFunds', () => {
    it('should load funds into the store', () => {
      const funds = [testFund, testFund2];
      fundStore.loadFunds(funds);
      expect(fundStore.funds()).toEqual(funds);
    });

    it('should replace existing funds', () => {
      fundStore.loadFunds([testFund]);
      expect(fundStore.funds().length).toBe(1);
      fundStore.loadFunds([testFund, testFund2]);
      expect(fundStore.funds().length).toBe(2);
    });

    it('should handle empty funds array', () => {
      fundStore.loadFunds([testFund]);
      fundStore.loadFunds([]);
      expect(fundStore.funds()).toEqual([]);
    });
  });

  describe('loadTransactions', () => {
    it('should load transactions into the store', () => {
      const transactions = [
        {
          id: 1,
          fundId: 1,
          fundName: 'Test Fund',
          type: TransactionType.SUBSCRIBE,
          amount: -50000,
          date: new Date(),
          notification: NotificationMethod.EMAIL,
        },
      ];
      fundStore.loadTransactions(transactions);
      expect(fundStore.transactions()).toEqual(transactions);
    });

    it('should replace existing transactions', () => {
      const transaction1 = {
        id: 1,
        fundId: 1,
        fundName: 'Test Fund',
        type: TransactionType.SUBSCRIBE,
        amount: -50000,
        date: new Date(),
        notification: NotificationMethod.EMAIL,
      };
      fundStore.loadTransactions([transaction1]);
      expect(fundStore.transactions().length).toBe(1);

      const transaction2 = {
        id: 2,
        fundId: 2,
        fundName: 'Test Fund 2',
        type: TransactionType.CANCEL,
        amount: 50000,
        date: new Date(),
        notification: NotificationMethod.SMS,
      };
      fundStore.loadTransactions([transaction1, transaction2]);
      expect(fundStore.transactions().length).toBe(2);
    });
  });

  describe('subscribe', () => {
    beforeEach(() => {
      fundStore.reset();
    });

    it('should subscribe user to a fund with sufficient balance', () => {
      const result = fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      expect(result).toBe(true);
      expect(fundStore.subscriptions()).toContain(testFund.id);
      expect(fundStore.balance()).toBe(500000 - testFund.minAmount);
    });

    it('should add transaction when subscribing', () => {
      const initialTransactionCount = fundStore.transactions().length;
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      expect(fundStore.transactions().length).toBe(initialTransactionCount + 1);

      const latestTransaction = fundStore.transactions()[fundStore.transactions().length - 1];
      expect(latestTransaction.type).toBe(TransactionType.SUBSCRIBE);
      expect(latestTransaction.amount).toBe(-testFund.minAmount);
      expect(latestTransaction.fundId).toBe(testFund.id);
    });

    it('should clear error when subscription is successful', () => {
      fundStore.error.set('Some error');
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      expect(fundStore.error()).toBeNull();
    });

    it('should not subscribe with insufficient balance', () => {
      const expensiveFund: Fund = {
        id: 99,
        name: 'Expensive Fund',
        minAmount: 600000,
        category: FundCategory.FPV,
      };
      const result = fundStore.subscribe(expensiveFund, NotificationMethod.EMAIL);
      expect(result).toBe(false);
      expect(fundStore.subscriptions()).not.toContain(expensiveFund.id);
      expect(fundStore.balance()).toBe(500000);
    });

    it('should set error message on insufficient balance', () => {
      const expensiveFund: Fund = {
        id: 99,
        name: 'Expensive Fund',
        minAmount: 600000,
        category: FundCategory.FPV,
      };
      fundStore.subscribe(expensiveFund, NotificationMethod.EMAIL);
      expect(fundStore.error()).toBe('Saldo insuficiente para suscribirse al fondo.');
    });

    it('should handle subscription with SMS notification', () => {
      const result = fundStore.subscribe(testFund, NotificationMethod.SMS);
      expect(result).toBe(true);

      const latestTransaction = fundStore.transactions()[fundStore.transactions().length - 1];
      expect(latestTransaction.notification).toBe(NotificationMethod.SMS);
    });

    it('should allow multiple subscriptions', () => {
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      fundStore.subscribe(testFund2, NotificationMethod.SMS);

      expect(fundStore.subscriptions().length).toBe(2);
      expect(fundStore.subscriptions()).toContain(testFund.id);
      expect(fundStore.subscriptions()).toContain(testFund2.id);
      expect(fundStore.balance()).toBe(500000 - testFund.minAmount - testFund2.minAmount);
    });
  });

  describe('cancel', () => {
    beforeEach(() => {
      fundStore.reset();
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
    });

    it('should cancel subscription and refund balance', () => {
      const balanceBeforeCancel = fundStore.balance();
      const result = fundStore.cancel(testFund);

      expect(result).toBe(true);
      expect(fundStore.subscriptions()).not.toContain(testFund.id);
      expect(fundStore.balance()).toBe(balanceBeforeCancel + testFund.minAmount);
    });

    it('should add cancel transaction', () => {
      const initialTransactionCount = fundStore.transactions().length;
      fundStore.cancel(testFund);
      expect(fundStore.transactions().length).toBe(initialTransactionCount + 1);

      const latestTransaction = fundStore.transactions()[fundStore.transactions().length - 1];
      expect(latestTransaction.type).toBe(TransactionType.CANCEL);
      expect(latestTransaction.amount).toBe(testFund.minAmount);
    });

    it('should clear error when cancellation is successful', () => {
      fundStore.error.set('Some error');
      fundStore.cancel(testFund);
      expect(fundStore.error()).toBeNull();
    });

    it('should fail to cancel when not subscribed', () => {
      const unsubscribedFund: Fund = {
        id: 999,
        name: 'Not Subscribed Fund',
        minAmount: 50000,
        category: FundCategory.FPV,
      };
      const result = fundStore.cancel(unsubscribedFund);

      expect(result).toBe(false);
      expect(fundStore.error()).toBe('No estás suscrito a este fondo.');
    });

    it('should not modify balance on failed cancellation', () => {
      const balanceBeforeAttempt = fundStore.balance();
      const unsubscribedFund: Fund = {
        id: 999,
        name: 'Not Subscribed Fund',
        minAmount: 50000,
        category: FundCategory.FPV,
      };
      fundStore.cancel(unsubscribedFund);

      expect(fundStore.balance()).toBe(balanceBeforeAttempt);
    });
  });

  describe('reset', () => {
    it('should reset balance to initial value', () => {
      fundStore.balance.set(100000);
      fundStore.reset();
      expect(fundStore.balance()).toBe(500000);
    });

    it('should clear all funds', () => {
      fundStore.loadFunds([testFund, testFund2]);
      fundStore.reset();
      expect(fundStore.funds()).toEqual([]);
    });

    it('should clear all subscriptions', () => {
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      fundStore.reset();
      expect(fundStore.subscriptions()).toEqual([]);
    });

    it('should clear all transactions', () => {
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      fundStore.reset();
      expect(fundStore.transactions()).toEqual([]);
    });

    it('should clear error message', () => {
      fundStore.error.set('Some error');
      fundStore.reset();
      expect(fundStore.error()).toBeNull();
    });

    it('should reset all state properties at once', () => {
      fundStore.loadFunds([testFund, testFund2]);
      fundStore.subscribe(testFund, NotificationMethod.EMAIL);
      fundStore.error.set('Some error');

      fundStore.reset();

      expect(fundStore.balance()).toBe(500000);
      expect(fundStore.funds()).toEqual([]);
      expect(fundStore.subscriptions()).toEqual([]);
      expect(fundStore.transactions()).toEqual([]);
      expect(fundStore.error()).toBeNull();
    });
  });
});
