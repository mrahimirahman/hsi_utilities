import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

/** title, description, frequency and category hold i18n keys (reports.*). */
interface ReportMenuItem {
  title: string;
  description: string;
  route: string;
  status: 'Ready' | 'Pending';
  frequency: string;
  icon: string;
  category: string;
}

@Component({
  selector: 'app-reports-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './reports-menu.component.html',
  styleUrl: './reports-menu.component.css'
})
export class ReportsMenuComponent {
  readonly reportItems: ReportMenuItem[] = [
    {
      title: 'reports.pd103.menuTitle',
      description: 'reports.pd103.menuDesc',
      route: '/reports/pd103',
      status: 'Ready',
      frequency: 'reports.freq.daily',
      icon: 'bed',
      category: 'reports.category.wardCensus'
    },
    {
      title: 'reports.lean.title',
      description: 'reports.lean.menuDesc',
      route: '/reports/lean',
      status: 'Pending',
      frequency: 'reports.freq.tbc',
      icon: 'speed',
      category: 'reports.category.lean'
    },
    {
      title: 'reports.admissionEtd.title',
      description: 'reports.admissionEtd.menuDesc',
      route: '/reports/admission-etd',
      status: 'Pending',
      frequency: 'reports.freq.monthly',
      icon: 'emergency',
      category: 'reports.category.etd'
    },
    {
      title: 'reports.dama.title',
      description: 'reports.dama.menuDesc',
      route: '/reports/dama-diagnosis',
      status: 'Ready',
      frequency: 'reports.freq.monthly',
      icon: 'clinical_notes',
      category: 'reports.category.clinicalRecords'
    },
    {
      title: 'reports.referralEmergency.title',
      description: 'reports.referralEmergency.menuDesc',
      route: '/reports/referral-emergency-psychiatry',
      status: 'Pending',
      frequency: 'reports.freq.yearly',
      icon: 'psychology',
      category: 'reports.category.psychiatryEtd'
    },
    {
      title: 'reports.referralOther.title',
      description: 'reports.referralOther.menuDesc',
      route: '/reports/referral-other-departments-psychiatry',
      status: 'Pending',
      frequency: 'reports.freq.yearly',
      icon: 'sync_alt',
      category: 'reports.category.interDepartment'
    },
    {
      title: 'reports.activeUsers.title',
      description: 'reports.activeUsers.menuDesc',
      route: '/reports/active-user-ids',
      status: 'Pending',
      frequency: 'reports.freq.current',
      icon: 'badge',
      category: 'reports.category.userAccess'
    },
    {
      title: 'reports.dischargeSummary.title',
      description: 'reports.dischargeSummary.menuDesc',
      route: '/reports/discharge-summary-exception',
      status: 'Pending',
      frequency: 'reports.freq.newRequest',
      icon: 'assignment_late',
      category: 'reports.category.dischargeCompliance'
    },
    {
      title: 'reports.referralBreakdown.title',
      description: 'reports.referralBreakdown.menuDesc',
      route: '/reports/referral-case-breakdown',
      status: 'Pending',
      frequency: 'reports.freq.yearly',
      icon: 'bar_chart',
      category: 'reports.category.epidemiology'
    }
  ];

  readonly frequencies = Array.from(new Set(this.reportItems.map((item) => item.frequency)));
  readonly readyCount = this.reportItems.filter((item) => item.status === 'Ready').length;
  readonly readyPercent = Math.round((this.readyCount / this.reportItems.length) * 100);

  readonly query = signal('');
  readonly frequencyFilter = signal('ALL');
  readonly statusFilter = signal('ALL');

  readonly visibleItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    const frequency = this.frequencyFilter();
    const status = this.statusFilter();

    return this.reportItems
      .map((item, index) => ({ ...item, number: String(index + 1).padStart(2, '0') }))
      .filter((item) =>
        (!q || `${this.i18n.t(item.title)} ${this.i18n.t(item.description)} ${this.i18n.t(item.category)}`.toLowerCase().includes(q)) &&
        (frequency === 'ALL' || item.frequency === frequency) &&
        (status === 'ALL' || item.status === status)
      );
  });

  readonly hasFilters = computed(
    () => !!this.query() || this.frequencyFilter() !== 'ALL' || this.statusFilter() !== 'ALL'
  );

  constructor(private readonly i18n: I18nService) {}

  resetFilters(): void {
    this.query.set('');
    this.frequencyFilter.set('ALL');
    this.statusFilter.set('ALL');
  }
}
