import { Component, ElementRef, ViewChild, inject, signal, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgentService } from '../../services/agent';
import { ResumeStateService } from '../../services/resume-state';
import { marked } from 'marked';

@Component({
  selector: 'app-agent-panel',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="agent-panel">
      <div class="chat-container" #chatContainer>
        @for (msg of agentService.messages(); track msg.id) {
          <div class="message" [class.user]="msg.role === 'user'">
            <div class="avatar">
              {{ msg.role === 'user' ? 'You' : 'AI' }}
            </div>
            <div class="content">
              @if (msg.role === 'agent') {
                <div class="markdown" [class.typing]="msg.isStreaming" [innerHTML]="renderMarkdown(msg.content)"></div>
              } @else {
                {{ msg.content }}
              }
            </div>
          </div>
        }
        @if (agentService.isProcessing()) {
          <div class="message agent">
            <div class="avatar">AI</div>
            <div class="content typing">Thinking...</div>
          </div>
        }
      </div>

      <div class="input-area">
        <div class="prompt-tab">Prompt</div>
        <div class="input-actions" *ngIf="selectedFile()">
          <span class="file-chip">
            Resume: {{ selectedFile()?.name }}
            <button (click)="clearFile()">x</button>
          </span>
        </div>

        <div class="helper">Ask for layout, colors, sections, or content changes.</div>

        <div class="input-box">
          <div class="attach-wrap">
            <button class="attach-btn icon" (click)="toggleAttachMenu()" aria-label="Attach file">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
              </svg>
            </button>
            @if (attachOpen()) {
              <div class="attach-menu">
                <button (click)="openUpload('resume')">Upload resume</button>
                <button (click)="openUpload('image')">Upload image</button>
                <button (click)="openUpload('profile')">Upload profile photo</button>
              </div>
            }
          </div>
          <input
            #resumeInput
            type="file"
            hidden
            accept=".pdf,.docx"
            (change)="onFileSelected($event)"
          >
          <input
            #imageInput
            type="file"
            hidden
            accept="image/*"
            (change)="onImageSelected($event, 'image')"
          >
          <input
            #profileInput
            type="file"
            hidden
            accept="image/*"
            (change)="onImageSelected($event, 'profile')"
          >
          <textarea
            [(ngModel)]="inputText"
            (keydown.enter)="sendMessage($event)"
            placeholder="e.g., make two columns, increase heading size, add Awards section"
            rows="2"
          ></textarea>
          <button
            class="send-btn"
            [disabled]="!inputText() && !selectedFile()"
            (click)="sendMessage()"
            aria-label="Send message"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
        @if (photoError()) {
          <div class="inline-error">{{ photoError() }}</div>
        }
      </div>
    </div>
  `,
  styles: `
    .agent-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--bg-panel);
      border-right: 1px solid var(--border);
      min-height: 0;
      position: relative;
    }

    .chat-container {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      min-height: 0;
      -webkit-overflow-scrolling: touch;
    }

    .message {
      display: flex;
      gap: 0.875rem;
      max-width: 100%;
      margin-bottom: 1.25rem;
    }

    .message.user {
      align-self: flex-end;
      flex-direction: row-reverse;
    }

    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent) 0%, var(--accent-hover) 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
      flex-shrink: 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-transform: uppercase;
    }

    .avatar.user {
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
    }

    .content {
      flex: 1 1 auto;
      min-width: 0;
      font-size: 1rem;
      line-height: 1.6;
      color: var(--text-primary);
    }

    .text {
      padding: 0.875rem 1.125rem;
      border-radius: 1rem;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .message.user .text {
      background: var(--accent-soft);
      border: 1px solid transparent;
    }

    .message.assistant .text {
      background: var(--bg-panel);
      border: 1px solid var(--border);
    }

    .input-area {
      flex: 0 0 auto;
      background: var(--bg-panel);
      border-top: 1px solid var(--border);
      padding: 0.875rem 1rem;
    }

    .prompt-tab {
      display: inline-flex;
      align-items: center;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      background: var(--bg-input);
      border: 1px solid var(--border);
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }

    .helper {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
    }

    .input-box {
      display: flex;
      gap: 0.5rem;
      align-items: flex-end;
      background: var(--bg-input);
      border: 1.5px solid var(--border);
      border-radius: 0.75rem;
      padding: 0.5rem;
      transition: border-color 0.2s ease;
    }

    .input-box:focus-within {
      border-color: var(--accent);
      outline: none;
    }

    textarea {
      flex: 1;
      background: transparent;
      border: none;
      color: var(--text-primary);
      font-family: inherit;
      resize: none;
      min-height: 56px;
      max-height: 160px;
      padding: 0.4rem;
    }

    textarea:focus {
      outline: none;
    }

    .attach-wrap {
      position: relative;
      display: inline-flex;
    }

    .attach-menu {
      position: absolute;
      bottom: 110%;
      left: 0;
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      padding: 0.35rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 160px;
      box-shadow: 0 12px 30px -20px rgba(0,0,0,0.6);
      z-index: 10;
    }

    .attach-menu button {
      background: transparent;
      border: none;
      color: var(--text-primary);
      text-align: left;
      padding: 0.45rem 0.6rem;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 0.85rem;
    }

    .attach-menu button:hover {
      background: var(--bg-input);
    }

    .attach-btn, .send-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 0.85rem;
      padding: 0.45rem 0.75rem;
      cursor: pointer;
      border-radius: 0.5rem;
      font-weight: 600;
      white-space: nowrap;
      min-height: 44px;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .attach-btn.icon {
      width: 40px;
      height: 40px;
      padding: 0;
      border: 1px solid var(--border);
      background: var(--bg-panel);
    }

    .attach-btn svg, .send-btn svg {
      display: block;
    }

    .send-btn {
      color: white;
      background: var(--accent);
      border-radius: 0.5rem;
      padding: 0.5rem;
    }

    .send-btn:hover:not(:disabled) {
      background: var(--accent-hover);
      transform: scale(1.05);
    }

    .send-btn:active:not(:disabled) {
      transform: scale(0.95);
    }

    .send-btn:disabled {
      color: var(--text-secondary);
      opacity: 0.5;
    }

    .attach-btn:hover {
      background: var(--bg-soft);
      color: var(--text-primary);
      border-color: var(--accent);
      transform: scale(1.05);
    }

    .attach-btn:active {
      transform: scale(0.95);
    }

    .file-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(56, 189, 248, 0.2);
      color: var(--text-primary);
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.8rem;
      margin-bottom: 0.5rem;
    }

    .file-chip button {
      background: none;
      border: none;
      color: inherit;
      cursor: pointer;
      font-weight: bold;
    }

    .inline-error {
      margin-top: 0.5rem;
      color: #fda4af;
      font-size: 0.8rem;
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.35);
      padding: 0.5rem 0.75rem;
      border-radius: 0.5rem;
    }

    @media (max-width: 768px) {
      .agent-panel {
        height: 100%;
      }

      .chat-container {
        flex: 1;
        min-height: 0;
        max-height: calc(100vh - 64px - 200px);
        overflow-y: auto;
        overflow-x: hidden;
        scroll-behavior: smooth;
        padding: 0.75rem 1rem;
        padding-bottom: 1rem;
      }

      .input-area {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 20;
        padding: 0.75rem 1rem;
        padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
        background: var(--bg-panel);
        border-top: 1px solid var(--border);
        box-shadow: 0 -4px 12px rgba(0,0,0,0.1);
      }

      .attach-btn, .send-btn {
        min-height: 48px;
        min-width: 48px;
      }

      .input-box {
        padding: 0.5rem;
      }

      textarea {
        font-size: 16px; /* Prevents zoom on iOS */
      }
    }
  `
})
export class AgentPanel implements AfterViewChecked {
  agentService = inject(AgentService);
  resumeState = inject(ResumeStateService);
  inputText = signal('');
  selectedFile = signal<File | null>(null);
  photoError = signal<string | null>(null);
  attachOpen = signal(false);

  @ViewChild('chatContainer') chatContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('resumeInput') resumeInput!: ElementRef<HTMLInputElement>;
  @ViewChild('imageInput') imageInput!: ElementRef<HTMLInputElement>;
  @ViewChild('profileInput') profileInput!: ElementRef<HTMLInputElement>;
  private previousMessageCount = 0;

  ngAfterViewChecked() {
    const currentCount = this.agentService.messages().length;
    if (currentCount > this.previousMessageCount && this.chatContainer) {
      this.scrollToBottom();
      this.previousMessageCount = currentCount;
    }
  }

  scrollToBottom() {
    if (this.chatContainer) {
      const element = this.chatContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }

  toggleAttachMenu() {
    this.attachOpen.set(!this.attachOpen());
  }

  openUpload(type: 'resume' | 'image' | 'profile') {
    this.attachOpen.set(false);
    if (type === 'resume') {
      this.resumeInput.nativeElement.click();
    } else if (type === 'image') {
      this.imageInput.nativeElement.click();
    } else {
      this.profileInput.nativeElement.click();
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile.set(input.files[0]);
    }
  }

  clearFile() {
    this.selectedFile.set(null);
    if (this.resumeInput) {
      this.resumeInput.nativeElement.value = '';
    }
  }

  onImageSelected(event: Event, kind: 'image' | 'profile') {
    const input = event.target as HTMLInputElement;
    this.photoError.set(null);

    if (!input.files?.length) return;

    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      this.photoError.set('Please upload a valid image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.photoError.set('Image too large. Please use a file under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (kind === 'profile') {
        this.resumeState.setProfilePhoto(reader.result as string);
      } else {
        this.resumeState.addExtraImage(reader.result as string);
      }
      this.agentService.notifyUpload(kind === 'profile' ? 'Profile photo uploaded.' : 'Image uploaded. Ask me to place it if needed.');
    };
    reader.readAsDataURL(file);

    input.value = '';
  }

  sendMessage(event?: Event) {
    if (event) {
      event.preventDefault();
    }

    if (!this.inputText().trim() && !this.selectedFile()) return;

    this.agentService.processUserMessage(this.inputText(), this.selectedFile());

    this.inputText.set('');
    this.clearFile();
  }

  renderMarkdown(text: string): string {
    return marked.parse(text) as string;
  }
}

