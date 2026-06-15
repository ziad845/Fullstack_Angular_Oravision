// import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
// import { FormsModule } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// import { ChatService } from '../chatbot/chat.service';

// interface Message {
//   text: string;
//   sender: 'user' | 'bot';
// }

// @Component({
//   selector: 'app-chatbot',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './chatbot.component.html',
//   styleUrls: ['./chatbot.component.css']
// })
// export class ChatbotComponent implements OnInit {

//   message = '';
//   messages: Message[] = [];
//   isTyping = false;

//   @ViewChild('chatContainer') chatContainer!: ElementRef;

//   constructor(private chatService: ChatService) {}

//   ngOnInit() {
//     this.messages = [
//       { text: '👋 أهلاً! أنا مساعدك في تشخيص مشاكل الأسنان', sender: 'bot' }
//     ];
//   }

//   sendMessage() {
//     if (!this.message.trim()) return;

//     this.messages.push({
//       text: this.message,
//       sender: 'user'
//     });

//     const userMsg = this.message;
//     this.message = '';
//     this.isTyping = true;

//     this.scrollToBottom();

//     this.chatService.sendMessage(userMsg).subscribe({
//       next: (res) => {
//         this.messages.push({
//           text: res.reply,
//           sender: 'bot'
//         });

//         this.isTyping = false;
//         this.scrollToBottom();
//       },
//       error: () => {
//         this.messages.push({
//           text: 'حصل خطأ 😢',
//           sender: 'bot'
//         });

//         this.isTyping = false;
//       }
//     });
//   }

//   scrollToBottom() {
//     setTimeout(() => {
//       if (this.chatContainer) {
//         this.chatContainer.nativeElement.scrollTop =
//           this.chatContainer.nativeElement.scrollHeight;
//       }
//     }, 100);
//   }
// }


import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChatService } from '../chatbot/chat.service';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit {

  message = '';
  messages: Message[] = [];
  isTyping = false;

  @ViewChild('chatContainer') chatContainer!: ElementRef;

  constructor(private chatService: ChatService) {}

  ngOnInit() {
    this.messages = [
      {
        text: '👋 أهلاً! أنا مساعدك الذكي لمشاكل الأسنان، كيف أساعدك؟',
        sender: 'bot'
      }
    ];
  }

  sendMessage() {
    if (!this.message.trim()) return;

    const userMsg = this.message.trim();

    this.messages.push({
      text: userMsg,
      sender: 'user'
    });

    this.message = '';
    this.isTyping = true;
    this.scrollToBottom();

    this.chatService.sendMessage(userMsg).subscribe({

      next: (res: any) => {
        this.messages.push({
          text: res.reply || 'لا يوجد رد حالياً',
          sender: 'bot'
        });

        this.isTyping = false;
        this.scrollToBottom();
      },

      error: (err) => {
        console.log(err);

        this.messages.push({
          text: 'حدث خطأ في الاتصال بالسيرفر 😢',
          sender: 'bot'
        });

        this.isTyping = false;
        this.scrollToBottom();
      }

    });
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop =
          this.chatContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }
}