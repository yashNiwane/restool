import { Injectable } from '@angular/core';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Resume } from '../models/resume';
import { CanvasConfig } from '../models/canvas';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {

  constructor() { }

  async generateResume(rawText: string, instruction: string, apiKey: string): Promise<Resume> {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `You are an expert professional resume writer.
Your task is to analyze the provided raw text (which may be from a resume or just notes) and restructure it into a professional, modern resume JSON format.

Instructions from user: "${instruction || 'None'}"

Raw Text:
"""
${rawText}
"""

Output strictly valid JSON matching this interface:
{
  "personalInfo": { "fullName": "", "email": "", "phone": "", "location": "", "linkedin": "", "website": "", "summary": "", "photoUrl": "" },
  "experience": [{ "company": "", "position": "", "startDate": "", "endDate": "", "location": "", "description": ["bullet point 1", "bullet point 2"] }],
  "education": [{ "institution": "", "degree": "", "fieldOfStudy": "", "startDate": "", "endDate": "" }],
  "skills": [{ "category": "Technical", "items": ["Skill1", "Skill2"] }],
  "projects": [{ "name": "", "description": "", "technologies": [], "link": "" }]
}

Requirements:
1. Fix grammar and improve phrasing to be impact-oriented (use action verbs).
2. If dates are missing, use best guess or leave empty string, do not invent dates.
3. Summary should be professional and concise (2-3 sentences).
4. Ensure valid JSON output only, no markdown code blocks, no extra text.
5. If any section is empty, include it as an empty array or object.`;

      const result = await model.generateContent(prompt);
      const response = result.response;
      let text = response.text();

      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const resumeData = JSON.parse(text) as Resume;
      return resumeData;
    } catch (error: any) {
      if (error.message?.includes('API key')) {
        throw new Error('Invalid API key. Please check your Gemini API key and try again.');
      } else if (error.message?.includes('quota')) {
        throw new Error('API quota exceeded. Please check your Gemini API quota.');
      } else if (error instanceof SyntaxError) {
        throw new Error('Failed to parse AI response. The AI returned invalid data. Please try again.');
      } else {
        throw new Error(`Failed to generate resume: ${error.message || 'Unknown error'}`);
      }
    }
  }

  async updateResume(existingResume: Resume, instruction: string, apiKey: string): Promise<Resume> {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `You are an expert resume editor.
Update the resume JSON based on the user's instruction while preserving the overall structure and any fields not mentioned.

User instruction:
"${instruction}"

Current resume JSON:
${JSON.stringify(existingResume, null, 2)}

Return strictly valid JSON matching this interface:
{
  "personalInfo": { "fullName": "", "email": "", "phone": "", "location": "", "linkedin": "", "website": "", "summary": "", "photoUrl": "" },
  "experience": [{ "company": "", "position": "", "startDate": "", "endDate": "", "location": "", "description": ["bullet point 1"] }],
  "education": [{ "institution": "", "degree": "", "fieldOfStudy": "", "startDate": "", "endDate": "" }],
  "skills": [{ "category": "Technical", "items": ["Skill1"] }],
  "projects": [{ "name": "", "description": "", "technologies": [], "link": "" }]
}

Rules:
1. Preserve content not affected by the instruction.
2. Do not add new sections unless explicitly requested.
3. Ensure the output is valid JSON only, no markdown or extra text.`;

      const result = await model.generateContent(prompt);
      let text = result.response.text();
      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(text) as Resume;
    } catch (error: any) {
      if (error instanceof SyntaxError) {
        throw new Error('Failed to parse AI response. The AI returned invalid data. Please try again.');
      }
      throw new Error(`Failed to update resume: ${error.message || 'Unknown error'}`);
    }
  }

  async updateCanvas(existingResume: Resume, existingCanvas: CanvasConfig, instruction: string, apiKey: string)
    : Promise<{ resume: Resume; canvas: CanvasConfig }> {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `You are an expert resume design agent. Update both the resume content and the canvas layout based on the user's instruction.

User instruction:
"${instruction}"

Current resume JSON:
${JSON.stringify(existingResume, null, 2)}

Current canvas JSON:
${JSON.stringify(existingCanvas, null, 2)}

Return strictly valid JSON with this shape:
{
  "resume": { ...same resume schema... },
  "canvas": {
    "sections": [
      {
        "id": "summary",
        "type": "summary",
        "title": "",
        "showTitle": true,
        "columns": 2,
        "columnSpan": "all",
        "align": "left",
        "backgroundColor": "",
        "borderColor": "",
        "borderStyle": "solid",
        "borderWidth": "1px",
        "padding": "",
        "radius": 12,
        "listStyle": "disc",
        "listPosition": "outside",
        "imageHeight": 120,
        "imageRadius": 12,
        "imageColumns": 3,
        "imageFit": "cover"
      }
    ],
    "style": {
      "accentColor": "#38bdf8",
      "textColor": "#0f172a",
      "headingColor": "#0f172a",
      "mutedColor": "#64748b",
      "backgroundColor": "#ffffff",
      "borderColor": "#e2e8f0",
      "baseFontSize": 14,
      "headingScale": 1.15,
      "lineHeight": 1.6,
      "paragraphSpacing": 8,
      "sectionSpacing": 24,
      "columnGap": 32,
      "fontFamily": "IBM Plex Sans",
      "headingFontFamily": "Space Grotesk",
      "headingTransform": "uppercase",
      "headingLetterSpacing": 0.12,
      "bodyLetterSpacing": 0,
      "layout": "single",
      "page": { "maxWidth": "900px", "minHeight": "1100px", "padding": "2.5rem" },
      "showHeaderDivider": true,
      "headerDividerStyle": "solid",
      "headerDividerWidth": "1px",
      "headerDividerColor": "#e2e8f0",
      "headerAlign": "left",
      "contactStyle": "inline",
      "cardShadow": true,
      "radius": 20
    }
  }
}

Rules:
1. You may add/remove/reorder sections and change styles if the user asks.
2. Keep JSON valid, no markdown or extra text.
3. If user asks for more images, add an "imageRow" section and set image properties.
4. If user asks for two-column layout, set layout to "two-column".
5. Preserve existing content where not changed.
6. Use CSS units for padding and page sizes (px, rem, %, etc.).`;

      const result = await model.generateContent(prompt);
      let text = result.response.text();
      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(text) as { resume: Resume; canvas: CanvasConfig };
      return parsed;
    } catch (error: any) {
      if (error instanceof SyntaxError) {
        throw new Error('Failed to parse AI response. The AI returned invalid data. Please try again.');
      }
      throw new Error(`Failed to update canvas: ${error.message || 'Unknown error'}`);
    }
  }
}
