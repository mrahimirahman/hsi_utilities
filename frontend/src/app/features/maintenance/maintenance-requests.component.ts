import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../core/api.config';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

interface MaintenanceRequest {
  id: number;
  title: string;
  location: string;
  status: string;
  priority: string;
  description: string;
  assignedTeam: string;
  requestDate: string;
}

@Component({
  selector: 'app-maintenance-requests',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './maintenance-requests.component.html',
  styleUrl: './maintenance-requests.component.css'
})
export class MaintenanceRequestsComponent implements OnInit {
  readonly requests = signal<MaintenanceRequest[]>([]);

  constructor(private readonly http: HttpClient, private readonly i18n: I18nService) {}

  ngOnInit(): void {
    this.http.get<MaintenanceRequest[]>(`${API_BASE_URL}/requests`).subscribe((response) => {
      this.requests.set(response);
    });
  }

  // Same fields as DatePipe 'medium', with month names in the UI language
  formatDate(value: string): string {
    const date = new Date(value);
    if (!value || isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat(this.i18n.locale(), { dateStyle: 'medium', timeStyle: 'medium' }).format(date);
  }
}
