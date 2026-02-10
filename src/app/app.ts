import { Component, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgentPanel } from './components/agent-panel/agent-panel';
import { PreviewPanel } from './components/preview-panel/preview-panel';
import { ApiKey } from './components/api-key/api-key';

@Component({
  selector: 'app-root',
  imports: [CommonModule, AgentPanel, PreviewPanel, ApiKey],
  template: `
    <div class="app-layout">
      @if (!apiKey()) {
        <div class="modal-overlay">
          <app-api-key #apiKeyPanel (apiKeySet)="setApiKey($event)"></app-api-key>
        </div>
      }

      <header class="top-bar">
        <div class="left-actions">
          <h1 class="logo">Resume AI</h1>
          <button class="preview-toggle-btn" (click)="togglePreview()" aria-label="Toggle preview">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </button>
        </div>
        <div class="top-actions">
          <button class="icon-btn" (click)="apiKeyPanel.showApiKey()" aria-label="Set API Key">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
            </svg>
          </button>
          <button class="btn btn-ghost" (click)="downloadPdf()">Download</button>
          <button class="btn btn-ghost" (click)="toggleTheme()">{{ themeLabel() }}</button>
        </div>
        <button class="hamburger" (click)="toggleMenu()" aria-label="Open menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      @if (menuOpen()) {
        <div class="mobile-menu" (click)="toggleMenu()">
          <div class="menu-card" (click)="$event.stopPropagation()">
            <button (click)="downloadPdf()">Download</button>
            <button (click)="toggleTheme()">{{ themeLabel() }}</button>
            <button (click)="clearApiKey()">Change API Key</button>
          </div>
        </div>
      }

      <div class="split-screen" [style.--left-width.px]="leftWidth()">
        <main class="right-panel" [class.mobile-preview-open]="previewOpen()">
          <app-preview-panel></app-preview-panel>
          @if (previewOpen()) {
            <button class="close-preview-btn" (click)="togglePreview()" aria-label="Close preview">×</button>
          }
        </main>

        <div class="splitter" (mousedown)="startDrag($event)" title="Drag to resize"></div>

        <aside class="left-panel">
          <app-agent-panel></app-agent-panel>
        </aside>
      </div>
    </div>
  `,
  styles: `
    .app-layout {
      height: 100vh;
      display: flex;
      flex-direction: column;
      background: var(--bg-app);
    }

    .top-bar {
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
      border-bottom: 1px solid var(--border);
      background: var(--bg-app);
      position: relative;
    }

    .left-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .logo {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
      letter-spacing: -0.02em;
    }

    .top-actions {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--bg-panel);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--text-secondary);
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .icon-btn:hover {
      background: var(--bg-soft);
      color: var(--text-primary);
      transform: scale(1.05);
      border-color: var(--accent);
    }

    .icon-btn:active {
      transform: scale(0.95);
    }

    .hamburger {
      display: none;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--bg-panel);
      border: 1px solid var(--border);
      align-items: center;
      justify-content: center;
      gap: 4px;
      flex-direction: column;
      cursor: pointer;
    }

    .hamburger span {
      width: 18px;
      height: 2px;
      background: var(--text-primary);
      display: block;
    }

    .mobile-menu {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.4);
      z-index: 50;
      display: flex;
      align-items: flex-start;
      justify-content: flex-end;
      padding: 72px 1rem 1rem;
    }

    .menu-card {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-width: 180px;
    }

    .menu-card button {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-primary);
      padding: 0.5rem 0.75rem;
      border-radius: 0.5rem;
      cursor: pointer;
      text-align: left;
    }

    .menu-card button:hover {
      border-color: var(--accent);
    }

    .split-screen {
      display: flex;
      flex: 1;
      height: calc(100vh - 64px);
      overflow: hidden;
      min-height: 0;
    }

    .left-panel {
      width: var(--left-width, 360px);
      min-width: 280px;
      max-width: 520px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: var(--bg-panel);
      border-left: 1px solid var(--border);
      min-height: 0;
    }

    .right-panel {
      flex: 1;
      overflow: hidden;
      min-width: 0;
      min-height: 0;
    }

    .splitter {
      width: 6px;
      cursor: col-resize;
      background: transparent;
      position: relative;
    }

    .splitter::after {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--border);
      opacity: 0.5;
      transition: opacity 0.2s ease;
    }

    .splitter:hover::after {
      opacity: 1;
    }

    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(6px);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .preview-toggle-btn {
      display: none;
      width: 40px;
      height: 40px;
      align-items: center;
      justify-content: center;
      background: rgba(34, 197, 94, 0.1);
      border: 1px solid #22c55e;
      border-radius: 0.5rem;
      color: #22c55e;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      margin-left: 0.75rem;
    }

    .preview-toggle-btn:hover {
      background: rgba(34, 197, 94, 0.15);
      transform: scale(1.05);
      border-color: #16a34a;
    }

    .preview-toggle-btn:active {
      transform: scale(0.95);
    }

    .preview-toggle-btn svg {
      display: block;
    }

    .close-preview-btn {
      display: none;
    }

    @media (max-width: 900px) {
      .left-panel {
        width: 320px;
      }
    }

    @media (max-width: 768px) {
      .top-actions {
        display: none;
      }

      .preview-toggle-btn {
        display: inline-flex;
      }

      .hamburger {
        display: inline-flex;
      }

      .split-screen {
        flex-direction: column;
        height: calc(100vh - 64px);
      }

      .splitter {
        display: none;
      }

      .right-panel {
        position: fixed;
        top: 64px;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: -1;
        opacity: 0;
        pointer-events: none;
        background: var(--bg-app);
        transition: opacity 0.3s ease, z-index 0s 0.3s;
      }

      .right-panel.mobile-preview-open {
        z-index: 40;
        opacity: 1;
        pointer-events: auto;
        transition: opacity 0.3s ease, z-index 0s 0s;
      }

      .close-preview-btn {
        display: flex;
        position: fixed;
        top: 72px;
        right: 1rem;
        z-index: 50;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: var(--bg-panel);
        border: 1px solid var(--border);
        color: var(--text-primary);
        font-size: 1.5rem;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      }

      .close-preview-btn:hover {
        background: var(--bg-soft);
      }

      .left-panel {
        width: 100%;
        max-width: none;
        min-width: 0;
        height: calc(100vh - 64px);
        border-left: none;
        position: relative;
        z-index: 1;
      }
    }
  `
})
export class App {
  apiKey = signal<string | null>(localStorage.getItem('gemini_api_key'));
  isLight = signal(false);
  leftWidth = signal(360);
  menuOpen = signal(false);
  previewOpen = signal(false);
  private dragging = false;
  private dragStartX = 0;
  private dragStartWidth = 360;

  constructor() {
    const stored = localStorage.getItem('resume_theme');
    if (stored === 'light') {
      this.isLight.set(true);
      document.body.classList.add('light');
    }
  }

  themeLabel() {
    return this.isLight() ? 'Dark mode' : 'Light mode';
  }

  toggleTheme() {
    const next = !this.isLight();
    this.isLight.set(next);
    document.body.classList.toggle('light', next);
    localStorage.setItem('resume_theme', next ? 'light' : 'dark');
  }

  downloadPdf() {
    window.print();
  }

  toggleMenu() {
    this.menuOpen.set(!this.menuOpen());
  }

  togglePreview() {
    this.previewOpen.set(!this.previewOpen());
  }

  startDrag(event: MouseEvent) {
    this.dragging = true;
    this.dragStartX = event.clientX;
    this.dragStartWidth = this.leftWidth();
    event.preventDefault();
  }

  @HostListener('document:mouseup')
  stopDrag() {
    this.dragging = false;
  }

  @HostListener('document:mousemove', ['$event'])
  onDrag(event: MouseEvent) {
    if (!this.dragging) return;
    const delta = event.clientX - this.dragStartX;
    const next = Math.min(560, Math.max(260, this.dragStartWidth + delta));
    this.leftWidth.set(next);
  }

  setApiKey(key: string) {
    this.apiKey.set(key);
    localStorage.setItem('gemini_api_key', key);
  }

  clearApiKey() {
    this.apiKey.set(null);
    localStorage.removeItem('gemini_api_key');
  }
}
