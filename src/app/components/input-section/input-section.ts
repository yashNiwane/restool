import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ResumeStateService } from '../../services/resume-state';

@Component({
  selector: 'app-input-section',
  imports: [FormsModule],
  template: `
    <div class="input-container fade-in">
      <div class="text-center mb-4">
        <h1>Build your resume in seconds</h1>
        <p class="subtitle">Upload your old resume or paste your details. AI will do the rest.</p>
      </div>

      <div class="card">
        <!-- Tabs -->
        <div class="tabs">
          <button 
            (click)="activeTab.set('upload')"
            [class.active]="activeTab() === 'upload'"
            class="tab"
          >
            📄 Upload Resume
          </button>
          <button 
            (click)="activeTab.set('text')"
            [class.active]="activeTab() === 'text'"
            class="tab"
          >
            ✍️ Paste Text
          </button>
        </div>

        <!-- Error Message -->
        @if (error()) {
          <div class="error-message mb-3">
            {{ error() }}
          </div>
        }

        <!-- Tab Content -->
        <div class="tab-content">
          @if (activeTab() === 'upload') {
            <div 
              class="upload-zone"
              [class.dragover]="isDragging()"
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave($event)"
              (drop)="onDrop($event)"
              (click)="fileInput.click()"
            >
              <input 
                #fileInput 
                type="file" 
                hidden
                accept=".pdf,.docx" 
                (change)="onFileSelected($event)"
              />
              <div class="upload-icon">📤</div>
              <h3>{{ selectedFile() ? selectedFile()?.name : 'Click to upload or drag and drop' }}</h3>
              <p>PDF or DOCX (max 5MB)</p>
            </div>
          } @else {
            <div class="text-input-area">
              <textarea 
                [(ngModel)]="rawText"
                placeholder="Paste your work experience, skills, LinkedIn summary, or any information about yourself here..."
                rows="12"
              ></textarea>
              <small class="char-count">{{ rawText().length }} characters</small>
            </div>
          }

          <!-- Additional Instructions -->
          <div class="form-group mt-4">
            <label>Additional Instructions (Optional)</label>
            <input 
              [(ngModel)]="instruction"
              placeholder="e.g., 'Focus on technical skills' or 'Keep it to one page'"
            />
          </div>

          <!-- Generate Button -->
          <button 
            (click)="generateResume()"
            class="btn btn-primary full-width mt-3"
            [disabled]="!canGenerate() || isProcessing()"
          >
            @if (isProcessing()) {
              <span class="spinner"></span>
              Generating...
            } @else {
              ✨ Generate Resume
            }
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .input-container {
   max-width: 700px;
      margin: 0 auto;
    }
    
    h1 {
      color: white;
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }
    
    .subtitle {
      color: rgba(255, 255, 255, 0.9);
      font-size: 1.125rem;
    }
    
    .tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    
    .tab {
      padding: 0.75rem 1rem;
      background: #f8fafc;
      border: 2px solid transparent;
      border-radius: 0.5rem;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
    }
    
    .tab.active {
      background: white;
      border-color: var(--primary);
      color: var(--primary);
    }
    
    .upload-zone {
      border: 3px dashed #cbd5e1;
      border-radius: 1rem;
      padding: 3rem 2rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .upload-zone:hover,
    .upload-zone.dragover {
      border-color: var(--primary);
      background: rgba(99, 102, 241, 0.05);
    }
    
    .upload-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .upload-zone h3 {
      color: var(--text-light);
      margin-bottom: 0.5rem;
    }
    
    .upload-zone p {
      color: var(--text-muted);
      font-size: 0.875rem;
    }
    
    .text-input-area {
      position: relative;
    }
    
    textarea {
      min-height: 300px;
      resize: vertical;
    }
    
    .char-count {
      display: block;
      text-align: right;
      color: var(--text-muted);
      margin-top: 0.5rem;
    }
    
    .form-group {
      margin-bottom: 1rem;
    }
    
    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: var(--text-light);
    }
    
    .full-width {
      width: 100%;
    }
    
    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `
})
export class InputSection {
  private resumeState = inject(ResumeStateService);

  activeTab = signal<'upload' | 'text'>('upload');
  rawText = signal('');
  instruction = signal('');
  selectedFile = signal<File | null>(null);
  isDragging = signal(false);

  isProcessing = this.resumeState.isGenerating;
  error = this.resumeState.error;

  canGenerate() {
    if (this.activeTab() === 'upload') {
      return this.selectedFile() !== null;
    } else {
      return this.rawText().length >= 50;
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    if (event.dataTransfer?.files?.length) {
      this.selectedFile.set(event.dataTransfer.files[0]);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile.set(input.files[0]);
    }
  }

  generateResume() {
    const apiKey = localStorage.getItem('gemini_api_key');
    if (!apiKey) return;

    this.resumeState.generateResume(
      this.activeTab() === 'upload' ? this.selectedFile() : null,
      this.activeTab() === 'text' ? this.rawText() : '',
      this.instruction(),
      apiKey
    );
  }
}
