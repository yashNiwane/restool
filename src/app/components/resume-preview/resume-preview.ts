import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResumeStateService } from '../../services/resume-state';
import { CanvasSection } from '../../models/canvas';

@Component({
  selector: 'app-resume-preview',
  imports: [CommonModule],
  template: `
    <div class="preview-container">
      <div class="toolbar">
        <button (click)="reset()" class="btn btn-ghost">Back</button>
        <button (click)="print()" class="btn btn-primary">Download PDF</button>
      </div>

      @if (resume()) {
        <div class="resume-paper" id="resume-content" [ngStyle]="paperStyle()">
          <header class="resume-header" [ngClass]="headerClass()" [ngStyle]="headerStyle()">
            <div class="header-main">
              <div class="identity">
                <h1 contenteditable="true" spellcheck="false" [ngStyle]="headingStyle()">
                  {{ resume()?.personalInfo?.fullName }}
                </h1>
                <div class="contact-info" [ngClass]="contactClass()">
                  @if (resume()?.personalInfo?.email) { <span>{{ resume()?.personalInfo?.email }}</span> }
                  @if (resume()?.personalInfo?.phone) { <span>{{ resume()?.personalInfo?.phone }}</span> }
                  @if (resume()?.personalInfo?.location) { <span>{{ resume()?.personalInfo?.location }}</span> }
                  @if (resume()?.personalInfo?.linkedin) { <span>{{ resume()?.personalInfo?.linkedin }}</span> }
                  @if (resume()?.personalInfo?.website) { <span>{{ resume()?.personalInfo?.website }}</span> }
                </div>
              </div>
              @if (resumeState.profilePhoto()) {
                <div class="photo">
                  <img [src]="resumeState.profilePhoto()!" alt="Profile photo" />
                </div>
              }
            </div>
          </header>

          <div class="canvas" [class.two-column]="canvas().style.layout === 'two-column'">
            @for (section of canvas().sections; track section.id) {
              <section class="resume-section" [ngClass]="section.type" [ngStyle]="sectionStyle(section)">
                @if (section.showTitle !== false) {
                  <h2 [ngStyle]="headingStyle()">{{ section.title || defaultTitle(section.type) }}</h2>
                }

                @switch (section.type) {
                  @case ('summary') {
                    @if (resume()?.personalInfo?.summary) {
                      <p class="summary" contenteditable="true" spellcheck="false">{{ resume()?.personalInfo?.summary }}</p>
                    }
                  }
                  @case ('skills') {
                    <div class="skills-grid" [ngStyle]="skillsGridStyle(section)">
                      @for (group of resume()?.skills; track $index) {
                        <div class="skill-group">
                          <h3 contenteditable="true" spellcheck="false">{{ group.category }}</h3>
                          <p contenteditable="true" spellcheck="false">{{ group.items.join(', ') }}</p>
                        </div>
                      }
                    </div>
                  }
                  @case ('experience') {
                    @for (job of resume()?.experience; track $index) {
                      <div class="experience-item">
                        <div class="job-header">
                          <h3 contenteditable="true" spellcheck="false">{{ job.position }}</h3>
                          <span class="date" contenteditable="true" spellcheck="false">{{ job.startDate }} - {{ job.endDate }}</span>
                        </div>
                        <div class="company-info">
                          <span class="company" contenteditable="true" spellcheck="false">{{ job.company }}</span>
                          @if (job.location) { <span class="location" contenteditable="true" spellcheck="false">{{ job.location }}</span> }
                        </div>
                        <ul class="achievements" [ngStyle]="listStyle(section)">
                          @for (point of job.description; track $index) {
                            <li contenteditable="true" spellcheck="false">{{ point }}</li>
                          }
                        </ul>
                      </div>
                    }
                  }
                  @case ('projects') {
                    @for (project of resume()?.projects; track $index) {
                      <div class="project-item">
                        <h3 contenteditable="true" spellcheck="false">{{ project.name }}</h3>
                        <p class="project-desc" contenteditable="true" spellcheck="false">{{ project.description }}</p>
                        @if (project.technologies.length) { <p class="tech-stack"><strong>Tech:</strong> {{ project.technologies.join(', ') }}</p> }
                      </div>
                    }
                  }
                  @case ('education') {
                    @for (edu of resume()?.education; track $index) {
                      <div class="education-item">
                        <div class="edu-header">
                          <h3 contenteditable="true" spellcheck="false">{{ edu.institution }}</h3>
                          <span class="date" contenteditable="true" spellcheck="false">{{ edu.startDate }} - {{ edu.endDate }}</span>
                        </div>
                        <p contenteditable="true" spellcheck="false">{{ edu.degree }}{{ edu.fieldOfStudy ? ' in ' + edu.fieldOfStudy : '' }}</p>
                      </div>
                    }
                  }
                  @case ('imageRow') {
                    <div class="image-row" [ngStyle]="imageRowStyle(section)">
                      @for (img of allImages(); track $index) {
                        <div class="image-card" [ngStyle]="imageCardStyle(section)">
                          <img [src]="img" [style.object-fit]="section.imageFit || 'cover'" alt="Canvas image" />
                        </div>
                      }
                    </div>
                  }
                  @case ('custom') {
                    <div class="custom-block" contenteditable="true" spellcheck="false">{{ section.content || 'Custom section' }}</div>
                  }
                }
              </section>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .preview-container {
      margin: 0 auto;
    }

    .toolbar {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }

    .resume-paper {
      background: var(--canvas-bg, #ffffff);
      padding: var(--page-padding, 2.5rem);
      border-radius: var(--canvas-radius, 20px);
      min-height: 297mm;
      width: 210mm;
      border: 1px solid var(--canvas-border, #e2e8f0);
      box-shadow: var(--canvas-shadow, none);
      font-size: var(--base-font-size, 14px);
      color: var(--text-color, #0f172a);
      line-height: var(--line-height, 1.6);
      letter-spacing: var(--body-letter-spacing, 0);
      margin: 0 auto;
    }

    .resume-header {
      border-bottom: var(--header-divider-width, 1px) var(--header-divider-style, solid) var(--header-divider-color, #e2e8f0);
      padding-bottom: 1.5rem;
      margin-bottom: 2rem;
    }

    .resume-header.center {
      text-align: center;
    }

    .resume-header.right {
      text-align: right;
    }

    .header-main {
      display: flex;
      justify-content: space-between;
      gap: 2rem;
      align-items: flex-start;
    }

    .resume-header.center .header-main,
    .resume-header.right .header-main {
      justify-content: space-between;
    }

    .identity h1 {
      font-size: calc(2.1rem * var(--heading-scale, 1));
      font-weight: 600;
      margin: 0 0 0.75rem 0;
      letter-spacing: var(--heading-letter-spacing, 0.12em);
      text-transform: var(--heading-transform, uppercase);
      font-family: var(--heading-font-family, inherit);
      color: var(--heading-color, #0f172a);
    }

    .contact-info {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem 1.25rem;
      font-size: 0.9rem;
      color: var(--muted-color, #64748b);
    }

    .contact-info.stacked {
      flex-direction: column;
      gap: 0.25rem;
    }

    .photo {
      width: 96px;
      height: 96px;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid var(--canvas-border, #e2e8f0);
      background: #f8fafc;
    }

    .photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .canvas.two-column {
      column-count: 2;
      column-gap: var(--column-gap, 2rem);
    }

    .resume-section {
      break-inside: avoid;
      margin-bottom: var(--section-spacing, 24px);
    }

    .resume-section h2 {
      font-size: calc(0.95rem * var(--heading-scale, 1));
      font-weight: 700;
      text-transform: var(--heading-transform, uppercase);
      letter-spacing: var(--heading-letter-spacing, 0.12em);
      margin-bottom: 1rem;
      color: var(--heading-color, #0f172a);
      border-bottom: 1px solid var(--accent-color, #38bdf8);
      padding-bottom: 0.35rem;
      font-family: var(--heading-font-family, inherit);
    }

    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
    }

    .skill-group h3 {
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .skill-group p {
      color: var(--muted-color, #64748b);
      font-size: 0.9rem;
      margin-bottom: var(--paragraph-spacing, 8px);
    }

    .experience-item,
    .project-item,
    .education-item {
      margin-bottom: 1.5rem;
    }

    .job-header,
    .edu-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 0.25rem;
    }

    .experience-item h3,
    .project-item h3,
    .education-item h3 {
      font-weight: 600;
      font-size: 1.05rem;
    }

    .date {
      font-size: 0.85rem;
      color: var(--muted-color, #64748b);
      white-space: nowrap;
    }

    .company-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }

    .company {
      font-weight: 600;
      color: var(--text-color, #0f172a);
    }

    .location {
      font-size: 0.85rem;
      color: var(--muted-color, #64748b);
      font-style: italic;
    }

    .achievements {
      list-style-type: disc;
      padding-left: 1.25rem;
      color: var(--text-color, #0f172a);
    }

    .achievements li {
      margin-bottom: 0.35rem;
      line-height: 1.6;
    }

    .project-desc {
      color: var(--text-color, #0f172a);
      margin: 0.5rem 0;
      line-height: 1.6;
    }

    .tech-stack {
      font-size: 0.85rem;
      color: var(--muted-color, #64748b);
      font-style: italic;
    }

    .summary {
      color: var(--text-color, #0f172a);
      line-height: 1.7;
      margin-top: 0.5rem;
      margin-bottom: var(--paragraph-spacing, 8px);
      font-size: 0.95rem;
    }

    .image-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 0.75rem;
    }

    .image-card {
      background: #f8fafc;
      border: 1px solid var(--canvas-border, #e2e8f0);
      border-radius: 12px;
      overflow: hidden;
      height: 120px;
    }

    .image-card img {
      width: 100%;
      height: 100%;
    }

    .custom-block {
      padding: 0.75rem;
      border: 1px dashed #cbd5e1;
      border-radius: 8px;
      color: var(--text-color, #0f172a);
      line-height: 1.6;
      margin-bottom: var(--paragraph-spacing, 8px);
    }

    [contenteditable]:focus {
      outline: 2px solid rgba(56, 189, 248, 0.3);
      background: rgba(56, 189, 248, 0.1);
      border-radius: 4px;
      padding: 0 4px;
    }

    @media print {
      .toolbar { display: none; }
      .resume-paper {
        box-shadow: none;
        padding: 0;
        border: none;
      }
    }

    @media (max-width: 900px) {
      .resume-paper {
        padding: 2rem;
      }

      .header-main {
        flex-direction: column;
        align-items: flex-start;
      }

      .canvas.two-column {
        column-count: 1;
      }
    }

    @media (max-width: 640px) {
      .resume-paper {
        padding: 1.5rem;
      }

      .identity h1 {
        font-size: 1.8rem;
      }

      .job-header,
      .edu-header,
      .company-info {
        flex-direction: column;
        align-items: flex-start;
      }

      .date {
        margin-top: 0.25rem;
      }
    }
  `
})
export class ResumePreview {
  resumeState = inject(ResumeStateService);
  resume = this.resumeState.resume;
  canvas = this.resumeState.canvas;

  paperStyle() {
    const style = this.canvas().style;
    return {
      '--base-font-size': `${style.baseFontSize}px`,
      '--heading-scale': style.headingScale.toString(),
      '--accent-color': style.accentColor,
      '--heading-color': style.headingColor,
      '--muted-color': style.mutedColor,
      '--paragraph-spacing': `${style.paragraphSpacing}px`,
      '--section-spacing': `${style.sectionSpacing}px`,
      '--line-height': style.lineHeight.toString(),
      '--column-gap': `${style.columnGap}px`,
      '--heading-letter-spacing': `${style.headingLetterSpacing}em`,
      '--body-letter-spacing': `${style.bodyLetterSpacing}em`,
      '--heading-transform': style.headingTransform,
      '--heading-font-family': style.headingFontFamily,
      '--page-max-width': style.page.maxWidth,
      '--page-min-height': style.page.minHeight,
      '--page-padding': style.page.padding,
      '--canvas-bg': style.backgroundColor,
      '--canvas-border': style.borderColor,
      '--header-divider-style': style.showHeaderDivider ? style.headerDividerStyle : 'none',
      '--header-divider-width': style.showHeaderDivider ? style.headerDividerWidth : '0',
      '--header-divider-color': style.headerDividerColor,
      '--canvas-radius': `${style.radius}px`,
      '--canvas-shadow': style.cardShadow
        ? '0 25px 50px -25px rgba(15, 23, 42, 0.45)'
        : 'none',
      color: style.textColor,
      fontFamily: style.fontFamily
    } as any;
  }

  headerClass() {
    const align = this.canvas().style.headerAlign;
    return {
      center: align === 'center',
      right: align === 'right'
    } as any;
  }

  contactClass() {
    return {
      stacked: this.canvas().style.contactStyle === 'stacked'
    } as any;
  }

  headerStyle() {
    if (!this.canvas().style.showHeaderDivider) {
      return { borderBottom: 'none' } as any;
    }
    return {} as any;
  }

  headingStyle() {
    const style = this.canvas().style;
    return {
      color: style.headingColor,
      fontFamily: style.headingFontFamily,
      textTransform: style.headingTransform,
      letterSpacing: `${style.headingLetterSpacing}em`
    } as any;
  }

  sectionStyle(section: CanvasSection) {
    const style: any = {};
    if (section.backgroundColor) style.background = section.backgroundColor;
    if (section.padding) style.padding = section.padding;
    if (section.radius !== undefined) style.borderRadius = `${section.radius}px`;
    if (section.align) style.textAlign = section.align;
    if (section.columnSpan === 'all') style.columnSpan = 'all';
    if (section.columns && section.columns > 1) {
      style.columnCount = section.columns;
      style.columnGap = '1.5rem';
    }
    if (section.borderStyle && section.borderStyle !== 'none') {
      style.border = `${section.borderWidth || '1px'} ${section.borderStyle} ${section.borderColor || '#e2e8f0'}`;
    }
    return style;
  }

  listStyle(section: CanvasSection) {
    return {
      listStyleType: section.listStyle || 'disc',
      listStylePosition: section.listPosition || 'outside'
    } as any;
  }

  skillsGridStyle(section: CanvasSection) {
    if (section.columns && section.columns > 0) {
      return { gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` } as any;
    }
    return {} as any;
  }

  imageRowStyle(section: CanvasSection) {
    const columns = section.imageColumns || 3;
    return {
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
    } as any;
  }

  imageCardStyle(section: CanvasSection) {
    return {
      height: `${section.imageHeight || 120}px`,
      borderRadius: `${section.imageRadius || 12}px`
    } as any;
  }

  allImages() {
    const images: string[] = [];
    if (this.resumeState.profilePhoto()) images.push(this.resumeState.profilePhoto()!);
    images.push(...this.resumeState.extraImages());
    return images;
  }

  defaultTitle(type: CanvasSection['type']) {
    switch (type) {
      case 'summary': return 'Summary';
      case 'skills': return 'Skills';
      case 'experience': return 'Experience';
      case 'projects': return 'Projects';
      case 'education': return 'Education';
      case 'imageRow': return 'Images';
      case 'custom': return 'Section';
      default: return 'Section';
    }
  }

  reset() {
    this.resumeState.reset();
  }

  print() {
    window.print();
  }
}
