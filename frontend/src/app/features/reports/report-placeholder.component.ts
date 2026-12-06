import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'app-report-placeholder',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './report-placeholder.component.html',
  styleUrl: './report-placeholder.component.css'
})
/** Route data holds i18n keys (reports.*); the template translates them. */
export class ReportPlaceholderComponent {
  constructor(private readonly route: ActivatedRoute) {}

  get reportTitle(): string {
    return this.route.snapshot.data['reportTitle'] ?? 'reports.placeholder.defaultTitle';
  }

  get reportDescription(): string {
    return this.route.snapshot.data['reportDescription'] ?? 'reports.placeholder.defaultDescription';
  }

  get reportStatus(): string {
    return this.route.snapshot.data['reportStatus'] ?? 'reports.placeholder.defaultStatus';
  }
}
