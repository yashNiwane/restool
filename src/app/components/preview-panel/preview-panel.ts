import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResumePreview } from '../resume-preview/resume-preview';
import { ResumeStateService } from '../../services/resume-state';

@Component({
  selector: 'app-preview-panel',
  imports: [CommonModule, ResumePreview],
  template: `
    <div class="preview-panel">
      <div class="artifact-header">
        <h2 class="artifact-title">Resume Preview</h2>
        <div class="artifact-actions">
          <button class="action-btn" (click)="downloadPdf()" aria-label="Download PDF" title="Download PDF">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
          </button>
          <button class="action-btn" (click)="toggleTheme()" aria-label="Toggle theme" title="Toggle theme">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="preview-scroll-area">
        @if (resumeState.resume()) {
          <div class="scale-wrapper">
             <app-resume-preview></app-resume-preview>
          </div>
        } @else {
          <div class="empty-state">
            <div class="icon">Resume</div>
            <h3>No Resume Generated Yet</h3>
            <p>Upload a file or ask the agent to create one for you.</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .preview-panel {
      position: relative;
      background: var(--bg-app);
      height: 100%;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .artifact-header {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--border);
      background: var(--bg-panel);
    }

    .artifact-title {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
      letter-spacing: 0.01em;
    }

    .artifact-actions {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .action-btn {
      width: 36px;
      height: 36px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--border);
      background: transparent;
      border-radius: 0.5rem;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .action-btn:hover {
      background: var(--bg-soft);
      color: var(--text-primary);
      border-color: var(--accent);
      transform: scale(1.05);
    }

    .action-btn:active {
      transform: scale(0.95);
    }

    .action-btn svg {
      display: block;
    }

    .preview-scroll-area {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      padding: 2rem;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      -webkit-overflow-scrolling: touch;
    }

    .scale-wrapper {
      transition: transform 0.2s;
      width: 100%;
      max-width: 21cm;
      background: white;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06);
      border-radius: 0.5rem;
      border: 1px solid var(--border);
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: var(--text-secondary);
      text-align: center;
      padding: 2rem;
    }

    .empty-state .icon {
      font-size: 0.85rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      margin-bottom: 1rem;
      opacity: 0.5;
      font-weight: 600;
    }

    .empty-state h3 {
      font-size: 1.25rem;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
      font-weight: 600;
    }

    .empty-state p {
      font-size: 0.95rem;
      line-height: 1.6;
    }

    @media (max-width: 768px) {
      .artifact-header {
        padding: 0.75rem 1rem;
      }

      .artifact-title {
        font-size: 0.85rem;
      }

      .action-btn {
        width: 32px;
        height: 32px;
      }

      .action-btn svg {
        width: 16px;
        height: 16px;
      }

      .preview-scroll-area {
        padding: 1rem;
        padding-top: 1.5rem;
      }

      .scale-wrapper {
        transform: scale(0.85);
        transform-origin: top center;
        box-shadow: 0 1px 2px rgba(0,0,0,0.08);
      }

      .empty-state h3 {
        font-size: 1.1rem;
      }

      .empty-state p {
        font-size: 0.9rem;
      }
    }
  `
})
export class PreviewPanel {
  resumeState = inject(ResumeStateService);

  downloadPdf() {
    window.print();
  }

  toggleTheme() {
    const body = document.body;
    const isLight = body.classList.contains('light');
    body.classList.toggle('light', !isLight);
    localStorage.setItem('resume_theme', isLight ? 'dark' : 'light');
  }
}
