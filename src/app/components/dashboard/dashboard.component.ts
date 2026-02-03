import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-dashboard',
    imports: [CommonModule, RouterOutlet],
    template: `
    <header class="fixed top-0 left-0 right-0 bg-neutral shadow-lg z-50 px-8 py-3">
      <h1 class="text-4xl font-bold text-primary">Talleres Vives</h1>
    </header>
    
    <main class="pt-20 pb-20">
      <router-outlet />
    </main>
  `
})
export class DashboardComponent { }
