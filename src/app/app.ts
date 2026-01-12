import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MainNav } from '@components/main-nav/main-nav';
import { Footer } from '@components/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MainNav, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('fund-manager-app');
}
