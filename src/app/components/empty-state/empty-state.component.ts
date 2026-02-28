import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, RouterLink],
  template: `
    <div class="empty-container">
      <mat-icon class="empty-icon">{{ icon }}</mat-icon>
      <h3 class="empty-title">{{ title }}</h3>
      <p class="empty-desc">{{ description }}</p>

      @if (actionLabel && actionRoute) {
        <a mat-raised-button [routerLink]="actionRoute" class="action-btn">
          <mat-icon>{{ actionIcon }}</mat-icon>
          {{ actionLabel }}
        </a>
      }

      @if (actionLabel && !actionRoute) {
        <button mat-raised-button class="action-btn" (click)="action.emit()">
          <mat-icon>{{ actionIcon }}</mat-icon>
          {{ actionLabel }}
        </button>
      }
    </div>
  `,
  styles: [`
    .empty-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 5rem 2rem;
      text-align: center;
      gap: 12px;
    }

    .empty-icon {
      font-size: 72px !important;
      width: 72px !important;
      height: 72px !important;
      color: var(--border);
    }

    .empty-title {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--text-secondary);
      margin: 0;
    }

    .empty-desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      max-width: 320px;
      margin: 0;
      line-height: 1.6;
    }

    .action-btn {
      margin-top: 8px;
      background: var(--accent) !important;
      color: #fff !important;
      border-radius: var(--radius-sm) !important;
      gap: 6px;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Nothing here';
  @Input() description = '';
  @Input() actionLabel = '';
  @Input() actionIcon = 'arrow_forward';
  @Input() actionRoute: string | null = null;
  @Output() action = new EventEmitter<void>();
}
