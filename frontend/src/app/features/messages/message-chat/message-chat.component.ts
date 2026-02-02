import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MessageService } from '../../../core/services/message.service';
import { AuthService } from '../../../core/services/auth.service';
import { Message } from '../../../shared/models/message';
import { Project } from '../../../shared/models/project';

@Component({
  selector: 'app-message-chat',
  templateUrl: './message-chat.component.html',
  styleUrls: ['./message-chat.component.scss']
})
export class MessageChatComponent implements OnInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;

  projectId!: number;
  messages: Message[] = [];
  messageForm: FormGroup;
  loading = true;
  currentUser: any = null;
  selectedProject: Project | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private messageService: MessageService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.messageForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(1000)]]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;

    // Get project ID from route or query params
    this.projectId = Number(this.route.snapshot.paramMap.get('projectId')) ||
                     Number(this.route.snapshot.queryParamMap.get('projectId'));

    if (this.projectId) {
      this.loadMessages();
    } else {
      this.loading = false;
      this.snackBar.open('Veuillez sélectionner un projet pour discuter', 'Fermer', { duration: 3000 });
    }
  }

  ngAfterViewInit() {
    // Auto-scroll to bottom when messages load
    setTimeout(() => {
      this.scrollToBottom();
    }, 100);
  }

  loadMessages(): void {
    if (!this.projectId) return;

    this.loading = true;
    this.messageService.getMessagesByProject(this.projectId).subscribe({
      next: (messages) => {
        this.messages = messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        this.loading = false;

        // Auto-scroll to bottom after loading
        setTimeout(() => {
          this.scrollToBottom();
        }, 100);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des messages', error);
        this.snackBar.open('Erreur lors du chargement des messages', 'Fermer', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  sendMessage(): void {
    if (this.messageForm.invalid || !this.projectId) return;

    const content = this.messageForm.get('content')?.value.trim();
    if (!content) return;

    const request = {
      content: content,
      projectId: this.projectId
    };

    this.messageService.createMessage(request).subscribe({
      next: (newMessage) => {
        this.messages.push(newMessage);
        this.messageForm.reset();
        this.scrollToBottom();

        this.snackBar.open('Message envoyé avec succès', 'Fermer', { duration: 2000 });
      },
      error: (error) => {
        console.error('Erreur lors de l\'envoi du message', error);
        this.snackBar.open('Erreur lors de l\'envoi du message', 'Fermer', { duration: 3000 });
      }
    });
  }

  scrollToBottom(): void {
    if (this.messagesContainer) {
      try {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      } catch (err) {
        console.warn('Could not scroll to bottom', err);
      }
    }
  }

  onEnterKeyPress(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key === 'Enter' && !keyboardEvent.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  isCurrentUserMessage(message: Message): boolean {
    return message.userId === this.currentUser?.id;
  }

  trackByMessageId(index: number, message: Message): number {
    return message.id;
  }

  formatDate(dateValue: string | Date): string {
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }
}
