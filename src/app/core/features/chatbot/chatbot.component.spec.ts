import { Component, ViewChild, ElementRef } from '@angular/core';
import { ChatService } from '../chatbot/chat.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent {

  message = '';
  messages: any[] = [];
  isTyping = false;

  @ViewChild('chatContainer') chatContainer!: ElementRef;

  constructor(private chatService: ChatService) {}

  sendMessage() {
    if (!this.message.trim()) return;

    // 👤 رسالة اليوزر
    this.messages.push({
      text: this.message,
      sender: 'user'
    });

    const userMessage = this.message;
    this.message = '';

    this.isTyping = true;

    this.scrollToBottom();

    this.chatService.sendMessage(userMessage).subscribe({
      next: (res) => {
        this.messages.push({
          text: res.reply,
          sender: 'bot'
        });

        this.isTyping = false;
        this.scrollToBottom();
      },
      error: () => {
        this.messages.push({
          text: 'حصل خطأ 😢',
          sender: 'bot'
        });

        this.isTyping = false;
      }
    });
  }

  scrollToBottom() {
    setTimeout(() => {
      this.chatContainer.nativeElement.scrollTop =
        this.chatContainer.nativeElement.scrollHeight;
    }, 100);
  }
}