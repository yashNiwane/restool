import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-api-key',
  imports: [FormsModule],
  template: `
    <div class="card fade-in">
      <div class="text-center mb-4">
        <div class="icon-circle">API</div>
        <h2>Enter your Gemini API Key</h2>
        <p class="text-muted">Stored locally. Never sent to our servers.</p>
      </div>

      <div class="form-group">
        <label for="apiKey">API Key</label>
        <input
          type="password"
          id="apiKey"
          [(ngModel)]="key"
          placeholder="AIzaSy..."
          (keyup.enter)="saveKey()"
        />
        <small class="helper-text">
          Get a key from Google AI Studio.
        </small>
      </div>

      <button
        (click)="saveKey()"
        [disabled]="key().trim().length === 0"
        class="btn btn-primary full-width mt-3"
      >
        Continue
      </button>
    </div>
  `,
  styles: `
    .card {
      background: white;
      border-radius: 18px;
      padding: 2rem;
      width: min(440px, 92vw);
      box-shadow: 0 20px 45px -30px rgba(15, 23, 42, 0.45);
      border: 1px solid #e2e8f0;
    }

    .icon-circle {
      width: 56px;
      height: 56px;
      background: var(--accent-soft);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.9rem;
      font-weight: 700;
      margin: 0 auto 1rem;
      color: var(--accent);
      letter-spacing: 0.1em;
    }

    h2 {
      color: #0f172a;
      margin-bottom: 0.5rem;
      font-size: 1.4rem;
    }

    .text-muted {
      color: #64748b;
      font-size: 0.9rem;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #0f172a;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
    }

    input {
      width: 100%;
      padding: 0.7rem 0.9rem;
      border-radius: 0.6rem;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      font-size: 0.95rem;
    }

    input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
      background: white;
    }

    .helper-text {
      display: block;
      margin-top: 0.5rem;
      color: #64748b;
      font-size: 0.75rem;
    }

    .full-width {
      width: 100%;
    }
  `
})
export class ApiKey {
  key = signal('');
  apiKeySet = output<string>();

  saveKey() {
    if (this.key().trim().length > 0) {
      this.apiKeySet.emit(this.key().trim());
    }
  }
}
