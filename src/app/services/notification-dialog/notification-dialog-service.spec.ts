import { TestBed } from '@angular/core/testing';
import { NotificationDialogService } from './notification-dialog-service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { NotificationMethod } from '@models/enums/notification-method.enum';
import { of } from 'rxjs';

describe('NotificationDialogService', () => {
  let service: NotificationDialogService;
  let matDialog: MatDialog;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationDialogService);
    matDialog = TestBed.inject(MatDialog);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('openNotificationDialog', () => {
    it('should open the notification dialog', () => {
      const dialogSpy = vi.spyOn(matDialog, 'open').mockReturnValue({
        afterClosed: () => of(NotificationMethod.EMAIL),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as MatDialogRef<any>);

      service.openNotificationDialog();

      expect(dialogSpy).toHaveBeenCalled();
    });
  });
});
