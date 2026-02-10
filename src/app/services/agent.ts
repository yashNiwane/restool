import { Injectable, signal } from '@angular/core';
import { ResumeStateService } from './resume-state';
import { GeminiService } from './gemini';

export interface ChatMessage {
    id: string;
    role: 'user' | 'agent';
    content: string;
    timestamp: Date;
    isStreaming?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AgentService {
    messages = signal<ChatMessage[]>([]);
    isProcessing = signal(false);

    constructor(
        private resumeState: ResumeStateService,
        private geminiService: GeminiService
    ) {
        this.addMessage('agent', "Hello! I'm your Resume Agent. Upload your current resume or paste your details, and I'll help you build a professional profile.");
    }

    async processUserMessage(text: string, file: File | null) {
        this.addMessage('user', text);
        this.isProcessing.set(true);

        try {
            const apiKey = localStorage.getItem('gemini_api_key');
            if (!apiKey) {
                this.addMessage('agent', "I need your Gemini API Key to proceed. Please enter it in the settings.");
                this.isProcessing.set(false);
                return;
            }

            const wantsImage = /\b(image|photo|picture|logo|headshot|avatar)\b/i.test(text);
            const hasImage = !!this.resumeState.profilePhoto() || this.resumeState.extraImages().length > 0;

            if (wantsImage && !hasImage) {
                this.addMessage('agent', "I can do that. Please upload an image using Attach ? Upload image (or Upload profile photo). Then tell me where to place it.");
                this.isProcessing.set(false);
                return;
            }

            if (file || (text.length > 50 && !this.resumeState.resume())) {
                this.addMessage('agent', "I'm analyzing your input and generating a draft...", true);

                await this.resumeState.generateResume(file, text, "", apiKey);
                this.updateLastMessage("I've created a first draft of your resume based on what you provided. You can see it in the preview panel. \n\nHow does it look? You can ask me to change specific sections or the layout.");

            } else {
                const current = this.resumeState.resume();
                if (!current) {
                    this.addMessage('agent', "Upload a resume or paste your details first, and I'll generate the initial draft.");
                } else {
                    this.addMessage('agent', "Got it. I'm applying your changes...", true);
                    await this.resumeState.applyCanvasInstruction(text, apiKey);
                    this.updateLastMessage("Done. I've updated the content and layout based on your request. Want more changes?");
                }
            }

        } catch (error: any) {
            this.addMessage('agent', `Error: ${error.message}`);
        } finally {
            this.isProcessing.set(false);
        }
    }

    notifyUpload(message: string) {
        this.addMessage('agent', message);
    }

    private addMessage(role: 'user' | 'agent', content: string, isStreaming = false) {
        this.messages.update(msgs => [...msgs, {
            id: Date.now().toString(),
            role,
            content,
            timestamp: new Date(),
            isStreaming
        }]);
    }

    private updateLastMessage(content: string) {
        this.messages.update(msgs => {
            const newMsgs = [...msgs];
            const last = newMsgs[newMsgs.length - 1];
            if (last && last.role === 'agent') {
                last.content = content;
                last.isStreaming = false;
            }
            return newMsgs;
        });
    }
}
