import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FundService } from './fund-service';
import { MOCK_FUNDS } from '@mocks/fund.mock';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { lastValueFrom } from 'rxjs';
import { API_ENDPOINTS } from '@constants/api-config.constant';

describe('FundService', () => {
  let service: FundService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FundService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FundService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getFunds', () => {
    it('should fetch funds from API and return correct data structure', async () => {
      const fundsPromise = lastValueFrom(service.getFunds());

      const req = httpMock.expectOne(API_ENDPOINTS.FUNDS);
      expect(req.request.method).toBe('GET');
      req.flush(MOCK_FUNDS);

      const funds = await fundsPromise;
      expect(funds).toEqual(MOCK_FUNDS);
      expect(Array.isArray(funds)).toBe(true);
      expect(funds.length).toBeGreaterThan(0);
      // Verify structure
      funds.forEach((fund) => {
        expect(fund).toHaveProperty('id');
        expect(fund).toHaveProperty('name');
        expect(fund).toHaveProperty('minAmount');
        expect(fund).toHaveProperty('category');
      });
    });

    it('should handle HTTP errors gracefully', async () => {
      const fundsPromise = lastValueFrom(service.getFunds());

      const req = httpMock.expectOne(API_ENDPOINTS.FUNDS);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      await expect(fundsPromise).rejects.toThrow();
    });
  });

  describe('fundsResource', () => {
    it('should have fundsResource defined', () => {
      expect(service.fundsResource).toBeDefined();
    });
  });

  describe('subscribeFund', () => {
    it('should return success response with correct parameters', async () => {
      const fundId = 1;
      const userId = 'user-001';
      const notificationMethod = NotificationMethod.EMAIL;

      const responsePromise = lastValueFrom(
        service.subscribeFund(fundId, userId, notificationMethod)
      );

      const funds = await responsePromise;
      expect(funds?.success).toBe(true);
      expect(funds?.message).toBeTruthy();
      expect(funds?.message).toContain(userId);
      expect(funds?.message).toContain(fundId.toString());
      expect(funds?.message).toContain(notificationMethod);
    });
  });

  describe('cancelSubscription', () => {
    it('should return success response with correct parameters', async () => {
      const fundId = 1;
      const userId = 'user-001';

      const responsePromise = lastValueFrom(service.cancelSubscription(fundId, userId));

      const response = await responsePromise;
      expect(response?.success).toBe(true);
      expect(response?.message).toBeTruthy();
      expect(response?.message).toContain(userId);
      expect(response?.message).toContain(fundId.toString());
    });
  });
});
