import { TestBed } from '@angular/core/testing';
import { FundService } from './fund-service';
import { MOCK_FUNDS } from '@mocks/fund.mock';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { lastValueFrom, Observable } from 'rxjs';
import { Fund } from '@models/fund.model';

describe('FundService', () => {
  let service: FundService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FundService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getFunds', () => {
    let funds$: Observable<Fund[]>;

    beforeEach(() => {
      funds$ = service.getFunds();
    });

    it('should return an observable of funds', async () => {
      const funds = await lastValueFrom(funds$);
      expect(funds).toEqual(MOCK_FUNDS);
      expect(funds.length).toBeGreaterThan(0);
    });

    it('should return all mock funds', async () => {
      const funds = await lastValueFrom(funds$);
      expect(funds).toEqual(MOCK_FUNDS);
    });

    it('should return funds with correct structure', async () => {
      const funds = await lastValueFrom(funds$);
      expect(Array.isArray(funds)).toBe(true);
      funds?.forEach((fund) => {
        expect(fund).toHaveProperty('id');
        expect(fund).toHaveProperty('name');
        expect(fund).toHaveProperty('minAmount');
        expect(fund).toHaveProperty('category');
      });
    });
  });

  describe('subscribeFund', () => {
    it('should return success response', async () => {
      const fundId = 1;
      const userId = 'user-001';
      const notificationMethod = NotificationMethod.EMAIL;

      const response = await lastValueFrom(
        service.subscribeFund(fundId, userId, notificationMethod)
      );
      expect(response?.success).toBe(true);
      expect(response?.message).toBeTruthy();
      expect(response?.message).toContain(userId);
      expect(response?.message).toContain(fundId.toString());
      expect(response?.message).toContain(notificationMethod);
    });
  });

  it('should include correct user ID in message', async () => {
    const fundId = 1;
    const userId = 'user-123';
    const notificationMethod = NotificationMethod.EMAIL;

    const response = await lastValueFrom(service.subscribeFund(fundId, userId, notificationMethod));
    expect(response?.message).toContain(userId);
  });

  it('should include correct fund ID in message', async () => {
    const fundId = 2;
    const userId = 'user-001';
    const notificationMethod = NotificationMethod.EMAIL;

    const response = await lastValueFrom(service.subscribeFund(fundId, userId, notificationMethod));
    expect(response?.message).toContain(fundId.toString());
  });

  describe('cancelSubscription', () => {
    it('should return success response', async () => {
      const fundId = 1;
      const userId = 'user-001';

      const response = await lastValueFrom(service.cancelSubscription(fundId, userId));
      expect(response?.success).toBe(true);
      expect(response?.message).toBeTruthy();
      expect(response?.message).toContain(userId);
      expect(response?.message).toContain(fundId.toString());
    });
  });

  it('should include correct user ID in message', async () => {
    const fundId = 1;
    const userId = 'user-456';

    const response = await lastValueFrom(service.cancelSubscription(fundId, userId));
    expect(response?.message).toContain(userId);
  });
});
