import { Injectable, signal } from '@angular/core';
import { Resume } from '../models/resume';
import { GeminiService } from './gemini';
import { ParserService } from './parser';
import { CanvasConfig } from '../models/canvas';

export type ResumeTemplate = 'auto' | 'modern' | 'classic' | 'sidebar' | 'compact';

const DEFAULT_CANVAS: CanvasConfig = {
  sections: [
    { id: 'summary', type: 'summary' },
    { id: 'skills', type: 'skills' },
    { id: 'experience', type: 'experience' },
    { id: 'projects', type: 'projects' },
    { id: 'education', type: 'education' },
  ],
  style: {
    accentColor: '#38bdf8',
    textColor: '#0f172a',
    headingColor: '#0f172a',
    mutedColor: '#64748b',
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
    baseFontSize: 14,
    headingScale: 1.15,
    lineHeight: 1.6,
    paragraphSpacing: 8,
    sectionSpacing: 24,
    columnGap: 32,
    fontFamily: 'IBM Plex Sans',
    headingFontFamily: 'Space Grotesk',
    headingTransform: 'uppercase',
    headingLetterSpacing: 0.12,
    bodyLetterSpacing: 0,
    layout: 'single',
    page: {
      maxWidth: '900px',
      minHeight: '1100px',
      padding: '2.5rem'
    },
    showHeaderDivider: true,
    headerDividerStyle: 'solid',
    headerDividerWidth: '1px',
    headerDividerColor: '#e2e8f0',
    headerAlign: 'left',
    contactStyle: 'inline',
    cardShadow: true,
    radius: 20
  }
};

@Injectable({
  providedIn: 'root'
})
export class ResumeStateService {
  resume = signal<Resume | null>(null);
  isGenerating = signal(false);
  error = signal<string | null>(null);
  profilePhoto = signal<string | null>(null);
  template = signal<ResumeTemplate>('auto');
  canvas = signal<CanvasConfig>(DEFAULT_CANVAS);
  extraImages = signal<string[]>([]);

  constructor(
    private geminiService: GeminiService,
    private parserService: ParserService
  ) { }

  async generateResume(file: File | null, rawText: string, instruction: string, apiKey: string) {
    this.isGenerating.set(true);
    this.error.set(null);

    try {
      let textToProcess = rawText.trim();

      if (file) {
        try {
          const parsedText = await this.parserService.parseFile(file);
          if (textToProcess) {
            textToProcess += '\n\n' + parsedText;
          } else {
            textToProcess = parsedText;
          }
        } catch (err: any) {
          this.error.set('Failed to read file. Please ensure it is a valid PDF or DOCX.');
          this.isGenerating.set(false);
          return;
        }
      }

      if (!textToProcess || textToProcess.trim().length < 10) {
        this.error.set('Please provide more text or upload a resume file.');
        this.isGenerating.set(false);
        return;
      }

      const resumeData = await this.geminiService.generateResume(textToProcess, instruction, apiKey);
      this.resume.set(resumeData);
      this.canvas.set(DEFAULT_CANVAS);
    } catch (err: any) {
      this.error.set(err.message || 'An unexpected error occurred during generation.');
    } finally {
      this.isGenerating.set(false);
    }
  }

  async applyCanvasInstruction(instruction: string, apiKey: string) {
    const currentResume = this.resume();
    const currentCanvas = this.canvas();
    if (!currentResume) return;

    const result = await this.geminiService.updateCanvas(currentResume, currentCanvas, instruction, apiKey);
    this.resume.set(result.resume);
    this.canvas.set(result.canvas);
  }

  updateResume(updatedResume: Resume) {
    this.resume.set(updatedResume);
  }

  setProfilePhoto(dataUrl: string | null) {
    this.profilePhoto.set(dataUrl);
  }

  addExtraImage(dataUrl: string) {
    const next = [...this.extraImages(), dataUrl];
    this.extraImages.set(next);
  }

  removeExtraImage(index: number) {
    const next = [...this.extraImages()];
    next.splice(index, 1);
    this.extraImages.set(next);
  }

  setTemplate(template: ResumeTemplate) {
    this.template.set(template);
  }

  reset() {
    this.resume.set(null);
    this.error.set(null);
    this.profilePhoto.set(null);
    this.template.set('auto');
    this.canvas.set(DEFAULT_CANVAS);
    this.extraImages.set([]);
  }
}
