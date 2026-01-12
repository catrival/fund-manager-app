import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { RouterModule, Routes } from '@angular/router';
import { FundList } from '@components/fund-list/fund-list';

// Define routes for testing purposes.
const routes: Routes = [{ path: 'funds', component: FundList }];

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, RouterModule.forRoot(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
