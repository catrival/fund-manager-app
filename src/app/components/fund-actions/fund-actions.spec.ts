import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FundActions } from './fund-actions';
import { By } from '@angular/platform-browser';

describe('FundActions', () => {
  let fixture: ComponentFixture<FundActions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FundActions],
    }).compileComponents();

    fixture = TestBed.createComponent(FundActions);
    fixture.componentRef.setInput('fund', { id: 1, name: 'Demo Fund' });
    fixture.componentRef.setInput('isSubscribed', false);
    fixture.componentRef.setInput('isLoading', false);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it("shows 'Cancelar' button and emits cancel when subscribed", () => {
    fixture.componentRef.setInput('isSubscribed', true);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button')).nativeElement;
    expect(button.textContent).toContain('Cancelar');

    let emitted = false;
    fixture.componentRef.instance.cancel.subscribe(() => (emitted = true));
    button.click();
    expect(emitted).toBe(true);

    fixture.componentRef.setInput('isLoading', true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });

  it("shows 'Subscribirse' button and emits subscribe when NOT subscribed", () => {
    fixture.componentRef.setInput('isSubscribed', false);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button')).nativeElement;
    expect(button.textContent).toContain('Subscribirse');

    let emitted = false;
    fixture.componentRef.instance.subscribe.subscribe(() => (emitted = true));
    button.click();
    expect(emitted).toBe(true);
    fixture.componentRef.setInput('isLoading', true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });
});
