  // // import { Component, OnInit } from '@angular/core';
  // // import { CommonModule } from '@angular/common';
  // // import { Router } from '@angular/router';
  // // import { HistoryService, DiagnosisResult } from '../services/history.service';

  // // @Component({
  // //   selector: 'app-history',
  // //   standalone: true,
  // //   imports: [CommonModule],
  // //   templateUrl: './history.component.html',
  // //   styleUrls: ['./history.component.css']
  // // })
  // // export class HistoryComponent implements OnInit {

  // //   history: DiagnosisResult[] = [];

  // //   constructor(
  // //     private historyService: HistoryService,
  // //     private router: Router
  // //   ) {}

  // //   ngOnInit(): void {
  // //     this.loadHistory();
  // //   }

  // //   loadHistory(): void {
  // //     this.history = this.historyService.getAll();
  // //   }

  // //   deleteItem(id: number): void {
  // //     if (confirm('Delete this item?')) {
  // //       this.historyService.delete(id);
  // //       this.loadHistory();
  // //     }
  // //   }

  // //   clearAll(): void {
  // //     if (confirm('Clear all history?')) {
  // //       this.historyService.clear();
  // //       this.loadHistory();
  // //     }
  // //   }

  // //   goBack(): void {
  // //     this.router.navigate(['/diagnosis']);
  // //   }
  // // }




  // import { Component, OnInit } from '@angular/core';
  // import { CommonModule } from '@angular/common';
  // import { Router } from '@angular/router';
  // import { HistoryService, DiagnosisResult } from '../services/history.service';

  // @Component({
  //   selector: 'app-history',
  //   standalone: true,
  //   imports: [CommonModule],
  //   templateUrl: './history.component.html',
  //   styleUrls: ['./history.component.css']
  // })
  // export class HistoryComponent implements OnInit {

  //   history: DiagnosisResult[] = [];

  //   beforeScan!: DiagnosisResult;
  //   afterScan!: DiagnosisResult;

  //   improvement = 0;

  //   compareRows: any[] = [];

  //   constructor(
  //     private historyService: HistoryService,
  //     private router: Router
  //   ) {}

  //   ngOnInit(): void {
  //     this.loadHistory();
  //   }

  //   loadHistory() {
  //     this.history = this.historyService.getAll();

  //     if (this.history.length >= 2) {
  //       this.afterScan = this.history[0];
  //       this.beforeScan = this.history[1];

  //       this.improvement = this.calculateImprovement();
  //       this.buildComparison();
  //     }
  //   }

  //   calculateImprovement(): number {

  //     const beforeHealthy =
  //       this.getValue(this.beforeScan.classes, 'Healthy');

  //     const afterHealthy =
  //       this.getValue(this.afterScan.classes, 'Healthy');

  //     const diff = (afterHealthy - beforeHealthy) * 100;

  //     return Math.max(0, Math.min(100, Math.round(50 + diff)));
  //   }

  //   buildComparison() {

  //     this.compareRows = this.beforeScan.classes.map(item => {

  //       const afterValue =
  //         this.getValue(this.afterScan.classes, item.label);

  //       const diff =
  //         (afterValue - item.confidence) * 100;

  //       return {
  //         label: item.label,
  //         before: Math.round(item.confidence * 100),
  //         after: Math.round(afterValue * 100),
  //         diff: Math.round(diff)
  //       };
  //     });
  //   }

  //   getValue(arr: any[], label: string): number {
  //     const found = arr.find(x => x.label === label);
  //     return found ? found.confidence : 0;
  //   }

  //   deleteItem(id: number) {
  //     this.historyService.delete(id);
  //     this.loadHistory();
  //   }

  //   clearAll() {
  //     this.historyService.clear();
  //     this.loadHistory();
  //   }

  //   goBack() {
  //     this.router.navigate(['/diagnosis']);
  //   }
  // }



  import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HistoryService, DiagnosisResult } from '../services/history.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit {

  history: DiagnosisResult[] = [];

  beforeScan!: DiagnosisResult;
  afterScan!: DiagnosisResult;

  improvement = 0;

  compareRows: any[] = [];

  constructor(
    private historyService: HistoryService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.loadHistory();
  }

  async loadHistory() {

    this.history = await this.historyService.getAll();
    console.log('HISTORY:', this.history);

    if (this.history.length >= 2) {
      this.afterScan = this.history[0];
      this.beforeScan = this.history[1];

      this.improvement = this.calculateImprovement();
      this.buildComparison();
    }
  }

  calculateImprovement(): number {

    const beforeHealthy =
      this.getValue(this.beforeScan.classes, 'Healthy');

    const afterHealthy =
      this.getValue(this.afterScan.classes, 'Healthy');

    const diff = (afterHealthy - beforeHealthy) * 100;

    return Math.max(0, Math.min(100, Math.round(50 + diff)));
  }

  buildComparison() {

    this.compareRows = this.beforeScan.classes.map(item => {

      const afterValue =
        this.getValue(this.afterScan.classes, item.label);

      const diff =
        (afterValue - item.confidence) * 100;

      return {
        label: item.label,
        before: Math.round(item.confidence * 100),
        after: Math.round(afterValue * 100),
        diff: Math.round(diff)
      };
    });
  }

  getValue(arr: any[], label: string): number {
    const found = arr.find(x => x.label === label);
    return found ? found.confidence : 0;
  }

  async deleteItem(id: number) {

    await this.historyService.delete(id);

    await this.loadHistory();
  }

  async clearAll() {

    await this.historyService.clear();

    await this.loadHistory();
  }

  goBack() {
    this.router.navigate(['/diagnosis']);
  }
}