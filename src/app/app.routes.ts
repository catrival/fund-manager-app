import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'funds',
    loadComponent: () => import('@components/fund-list/fund-list').then((m) => m.FundList),
    title: 'Funds List',
  },
  {
    path: '',
    redirectTo: 'funds',
    pathMatch: 'full',
  },
];
