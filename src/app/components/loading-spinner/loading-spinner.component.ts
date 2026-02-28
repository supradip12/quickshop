import { Component, Input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule, MatProgressBarModule],
  template: `
    <div class="loading-container">
      <mat-spinner [diameter]="56" color="warn" />
      <p class="loading-title">{{ title }}</p>
      <p class="loading-sub">{{ subtitle }}</p>
      <div class="progress-wrap">
        <mat-progress-bar mode="determinate" [value]="progress" color="warn" />
        <span class="progress-label">{{ progress | number:'1.0-0' }}%</span>
      </div>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 55vh;
      gap: 16px;
      text-align: center;
      padding: 2rem;
    }

    .loading-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }

    .loading-sub {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin: 0;
    }

    .progress-wrap {
      width: 240px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      align-items: center;
    }

    .progress-label {
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 600;
    }

    mat-progress-bar {
      width: 100%;
      border-radius: 4px;
      height: 6px;
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() title = 'Loading products…';
  @Input() subtitle = 'Fetching data from DummyJSON & FakeStore APIs';
  @Input() progress = 0;
}
