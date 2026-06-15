// import { Injectable } from '@angular/core';

// export interface DiagnosisClass {
//   label: string;
//   confidence: number;
// }

// export interface DiagnosisResult {
//   id: number;
//   image: string;
//   predicted: string;
//   classes: DiagnosisClass[];
//   date: Date;
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class HistoryService {

//   private storageKey = 'ai-dental-history';

//   getAll(): DiagnosisResult[] {
//     try {
//       const data = localStorage.getItem(this.storageKey);
//       return data ? JSON.parse(data) : [];
//     } catch {
//       return [];
//     }
//   }

//   add(result: DiagnosisResult): void {
//     const history = this.getAll();

//     history.unshift(result);

//     if (history.length > 20) {
//       history.pop();
//     }

//     localStorage.setItem(this.storageKey, JSON.stringify(history));
//   }

//   delete(id: number): void {
//     const updated = this.getAll().filter(item => item.id !== id);
//     localStorage.setItem(this.storageKey, JSON.stringify(updated));
//   }

//   clear(): void {
//     localStorage.removeItem(this.storageKey);
//   }
// }

import { Injectable } from '@angular/core';
import { SupabaseService } from '../../../services/supabase.service';

export interface DiagnosisClass {
  label: string;
  confidence: number;
}

export interface DiagnosisResult {
  id: number;
  image: string;
  predicted: string;
  confidence: number;
  severity: string;
  classes: DiagnosisClass[];
  recommendations: string[];
  created_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class HistoryService {
  constructor(private supabaseService: SupabaseService) {}

  async getAll(): Promise<DiagnosisResult[]> {
    const { data, error } = await this.supabaseService.supabase
      .from('diagnosis_history')
      .select('*')
      .order('created_at', { ascending: false });

    console.log('SUPABASE DATA:', data);
    console.log('SUPABASE ERROR:', error);

    if (error) {
      console.error('Supabase Error:', error);
      return [];
    }

    return (data || []).map((item: any) => ({
      id: item.id,
      image: item.image,
      predicted: item.prediction,
      confidence: item.confidence,
      severity: item.severity,
      classes: item.classes || [],
      recommendations: item.recommendations || [],
      created_at: item.created_at,
    }));
  }

  async delete(id: number): Promise<void> {
    console.log('Deleting ID:', id);

    const { data, error } = await this.supabaseService.supabase
      .from('diagnosis_history')
      .delete()
      .eq('id', id)
      .select();

    console.log('DELETE DATA:', data);
    console.log('DELETE ERROR:', error);

    if (error) {
      console.error(error);
    }
  }

  async clear(): Promise<void> {
    const { data, error } = await this.supabaseService.supabase
      .from('diagnosis_history')
      .delete()
      .neq('id', 0)
      .select();

    console.log('CLEAR DATA:', data);
    console.log('CLEAR ERROR:', error);

    if (error) {
      console.error(error);
    }
  }
}
