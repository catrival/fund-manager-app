import { Routes } from '@angular/router';
import { FundList } from './components/fund-list/fund-list';

export const routes: Routes = [
  {
    path: 'funds',
    component: FundList,
    title: 'Funds List',
  },
  {
    path: '',
    redirectTo: 'funds',
    pathMatch: 'full',
  },
];
