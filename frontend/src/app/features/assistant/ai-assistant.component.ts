import { Component, ElementRef, ViewChild, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { API_BASE_URL } from '../../core/api.config';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { AiAssistantService, AiAssistantChatResponse } from '../../core/ai-assistant.service';

interface ChatMessage {
  role: 'assistant' | 'user';
  content: string;
  // locally produced text: translated at render time so it follows the language toggle
  contentKey?: string;
  actionType?: string;
  actionLabel?: string;
  downloadUrl?: string;
}

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './ai-assistant.component.html',
  styleUrl: './ai-assistant.component.css'
})
export class AiAssistantComponent {
  @ViewChild('messagesPanel') private readonly messagesPanel?: ElementRef<HTMLDivElement>;

  readonly isOpen = signal(false);
  readonly isSending = signal(false);
  readonly messages = signal<ChatMessage[]>([
    {
      role: 'assistant',
      content: '',
      contentKey: 'assistant.welcome'
    }
  ]);

  draft = '';
  modelLabel = '';

  constructor(private readonly aiAssistantService: AiAssistantService, private readonly i18n: I18nService) {
    effect(() => {
      this.messages();
      queueMicrotask(() => this.scrollToBottom());
    });
  }

  toggle(): void {
    this.isOpen.set(!this.isOpen());
  }

  send(): void {
    const message = this.draft.trim();
    if (!message || this.isSending()) {
      return;
    }

    const history = this.messages().slice(0);
    this.messages.set(history.concat([{ role: 'user', content: message }]));
    this.draft = '';
    this.isSending.set(true);

    this.aiAssistantService.chat({
      message,
      history: history
        .map((item) => item.contentKey ? { role: item.role, content: this.i18n.t(item.contentKey) } : item)
        .filter((item) => !!item.content?.trim())
    }).subscribe({
      next: (response: AiAssistantChatResponse) => {
        this.isSending.set(false);
        this.modelLabel = response.model || '';
        this.messages.set(this.messages().concat([{
          role: 'assistant',
          content: response.reply || '',
          contentKey: response.reply ? undefined : 'assistant.noReply',
          actionType: response.actionType,
          actionLabel: response.actionLabel,
          downloadUrl: response.downloadUrl
        }]));
      },
      error: (error) => {
        this.isSending.set(false);
        const replyKey = error?.status === 401
          ? 'assistant.sessionExpired'
          : error?.status === 403
            ? 'assistant.adminOnly'
            : 'assistant.unreachable';
        this.messages.set(this.messages().concat([{ role: 'assistant', content: '', contentKey: replyKey }]));
      }
    });
  }

  sendOnEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  triggerDownload(url: string | undefined): void {
    if (!url) {
      return;
    }

    const absoluteUrl = this.toAbsoluteApiUrl(url);
    window.open(absoluteUrl, '_blank', 'noopener');
  }

  private toAbsoluteApiUrl(url: string): string {
    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    const apiOrigin = API_BASE_URL.replace(/\/api$/, '');
    if (url.startsWith('/')) {
      return apiOrigin + url;
    }

    return apiOrigin + '/' + url;
  }

  private scrollToBottom(): void {
    const panel = this.messagesPanel?.nativeElement;
    if (!panel) {
      return;
    }
    panel.scrollTop = panel.scrollHeight;
  }
}
