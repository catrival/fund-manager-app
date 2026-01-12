import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
import { SnackBar } from './snack-bar';
import { vi } from 'vitest';
import { SnackBarData } from '@models/snack-bar-data.model';

describe('SnackBar', () => {
  let mockSnackBarRef: { dismissWithAction: ReturnType<typeof vi.fn> };
  let fixture: ComponentFixture<SnackBar>;

  const createSnackBar = async (data: SnackBarData) => {
    mockSnackBarRef = { dismissWithAction: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [SnackBar],
      providers: [
        { provide: MatSnackBarRef, useValue: mockSnackBarRef },
        { provide: MAT_SNACK_BAR_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SnackBar);
    fixture.detectChanges();
  };

  it('shows success message and button ✅', async () => {
    await createSnackBar({ message: 'Todo salió bien', type: 'success' });

    const span = fixture.debugElement.query(By.css('[matSnackBarLabel]')).nativeElement;
    expect(span.textContent).toContain('Todo salió bien');

    const button = fixture.debugElement.query(By.css('button')).nativeElement;
    expect(button.textContent).toContain('✅');

    button.click();
    expect(mockSnackBarRef.dismissWithAction).toHaveBeenCalled();
  });

  it('shows error message and button ❌', async () => {
    await createSnackBar({ message: 'Ha ocurrido un error', type: 'error' });

    const span = fixture.debugElement.query(By.css('[matSnackBarLabel]')).nativeElement;
    expect(span.textContent).toContain('Ha ocurrido un error');

    const button = fixture.debugElement.query(By.css('button')).nativeElement;
    expect(button.textContent).toContain('❌');

    button.click();
    expect(mockSnackBarRef.dismissWithAction).toHaveBeenCalled();
  });
});
