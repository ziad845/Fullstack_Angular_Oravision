import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { jsPDF } from 'jspdf';
import { SupabaseService } from '../../services/supabase.service';
import { HistoryService } from './services/history.service';

@Component({
  selector: 'app-diagnosis',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './diagnosis.component.html',
  styleUrls: ['./diagnosis.component.css'],
})
export class DiagnosisComponent {
  apiUrl = 'https://diagnoseoravisionbackend-production.up.railway.app/predict-gradcam';

  selectedFile!: File;
  previewImage: string | null = null;

  state: 'IDLE' | 'ANALYZING' | 'DONE' = 'IDLE';

  result: any;
  gradcamImage: string = '';
  errorMessage: string = '';

  isDragging = false;

  showCamera = false;
  videoStream: MediaStream | null = null;

  constructor(
    private http: HttpClient,
    private router: Router,
    private historyService: HistoryService,
    private supabaseService: SupabaseService,
  ) {}
  goToHistory() {
    this.router.navigate(['/diagnosis/history']);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.selectedFile = file;
    this.readFile(file);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave() {
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;

    const file = event.dataTransfer?.files[0];
    if (!file) return;

    this.selectedFile = file;
    this.readFile(file);
  }

  readFile(file: File) {
    const reader = new FileReader();

    reader.onload = () => {
      this.previewImage = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  startAnalysis() {
    if (!this.selectedFile) return;
    this.errorMessage = '';

    this.state = 'ANALYZING';

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.http.post<any>(this.apiUrl, formData).subscribe({
      next: (res) => {
        console.log(res);

        if (res.detail?.error === 'not_dental_image') {
          this.errorMessage = res.detail.message || 'Please upload a valid dental image';

          this.state = 'IDLE';
          return;
        }
        if (!res.probabilities) {
          this.errorMessage = 'Invalid response from AI model';

          this.state = 'IDLE';
          return;
        }

        const classes = Object.entries(res.probabilities)
          .map(([label, confidence]) => ({
            label,
            confidence: Number(confidence),
          }))
          .sort((a: any, b: any) => b.confidence - a.confidence);

        this.result = {
          id: Date.now(),
          image: this.previewImage,
          predicted: res.prediction,
          confidence: res.confidence,
          severity: res.severity,
          recommendations: res.recommendations,
          classes,
          date: new Date(),
        };

        this.gradcamImage = res.gradcam_image || res.gradcam || res.image || '';

        this.supabaseService.supabase
          .from('diagnosis_history')
          .insert([
            {
              user_id: 'user1',
              prediction: res.prediction,
              confidence: res.confidence,
              severity: res.severity,
              image: this.previewImage,
              classes: classes,
              recommendations: res.recommendations,
            },
          ])
          .then(({ error }) => {
            if (error) {
              console.error('Supabase Error:', error);
            } else {
              console.log('Saved to Supabase ✅');
            }
          });

        this.state = 'DONE';
      },

      error: (err) => {
        console.log(err);
        alert('AI Server Error');
        this.state = 'IDLE';
      },
    });
  }

  reset() {
    this.previewImage = null;
    this.gradcamImage = '';
    this.state = 'IDLE';
  }

  exportPDF() {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('AI Dental Diagnosis Report', 20, 20);

    doc.setFontSize(12);

    doc.text(`Prediction: ${this.result.predicted}`, 20, 40);
    doc.text(`Confidence: ${(this.result.confidence * 100).toFixed(1)}%`, 20, 50);

    doc.text(`Severity: ${this.result.severity}`, 20, 60);

    let y = 80;

    doc.text('Recommendations:', 20, y);

    y += 10;

    this.result.recommendations.forEach((r: string) => {
      doc.text('- ' + r, 20, y);
      y += 10;
    });

    // Add GradCAM Image
    if (this.gradcamImage) {
      doc.addPage();

      doc.text('AI Focus Area (GradCAM)', 20, 20);

      doc.addImage(this.gradcamImage, 'JPEG', 15, 30, 180, 140);
    }

    doc.save('Dental-Report.pdf');
  }

  getRiskClass(value: number) {
    if (value > 0.75) return 'high';
    if (value > 0.45) return 'medium';
    return 'low';
  }
  async openCamera() {
    try {
      this.videoStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      this.showCamera = true;

      setTimeout(() => {
        const video = document.getElementById('cameraVideo') as HTMLVideoElement;

        if (video) {
          video.srcObject = this.videoStream;
        }
      }, 100);
    } catch (err) {
      console.error(err);
      alert('Cannot access camera');
    }
  }
}
