import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_BASE_URL } from '../../core/api.config';
import { AuthService } from '../../core/auth.service';
import { Router } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

interface AuditTrailChange {
  field: string;
  before: string | null;
  after: string | null;
}

interface AuditTrailEntry {
  id: string;
  module: string;
  editedAt: string;
  editedBy: string;
  editedName?: string;
  editedRole?: string;
  ticketNo?: string | null;
  patientMrn?: string | null;
  encounterId?: string | null;
  wardCode?: string | null;
  wardName?: string | null;
  reportDate?: string | null;
  disciplineName?: string | null;
  metricLabel?: string | null;
  targetTable?: string | null;
  targetKey?: string | null;
  reason?: string | null;
  changes: AuditTrailChange[];
}

interface AuditTrailResponse {
  fromDate: string;
  toDate: string;
  totalRecords: number;
  truncated: boolean;
  rows: AuditTrailEntry[];
  unavailableSources: string[];
}

@Component({
  selector: 'app-report-audit-log',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './report-audit-log.component.html',
  styleUrl: './report-audit-log.component.css'
})
export class ReportAuditLogComponent implements OnInit {
  // Same module codes and labels as the ticket report.
  readonly modules: { code: string; labelKey: string }[] = [
    { code: 'DISCHARGE', labelKey: 'tickets.module.discharge' },
    { code: 'DEATH', labelKey: 'tickets.module.death' },
    { code: 'PD103', labelKey: 'tickets.module.pd103' },
    { code: 'COMPLETE_TRANSFER', labelKey: 'tickets.module.completeTransfer' },
    { code: 'UNLOCK_DOCUMENT', labelKey: 'tickets.module.unlockDocument' },
    { code: 'BIRTH_TIME', labelKey: 'tickets.module.birthTime' },
    { code: 'DOCUMENT_STATUS', labelKey: 'tickets.module.documentStatus' },
    { code: 'ENCOUNTER_ACTIVE', labelKey: 'tickets.module.encounterActive' },
    { code: 'BED_CLASS', labelKey: 'tickets.module.bedClass' },
    { code: 'RENUMBER_SLOTS', labelKey: 'tickets.module.renumberSlots' },
    { code: 'SCHEDULE_VISIBILITY', labelKey: 'tickets.module.scheduleVisibility' },
    { code: 'MULTI_WARD', labelKey: 'tickets.module.multiWard' }
  ];

  // Discharge/death fields come as codes; HIS fix fields are raw HIS column names and shown as-is.
  private readonly fieldLabels: Record<string, string> = {
    encounterDischargeDate: 'reports.audit.field.encounterDischargeDate',
    encDischargeDate: 'reports.audit.field.encDischargeDate',
    preDischargeDate: 'reports.audit.field.preDischargeDate',
    preDischargeTime: 'reports.audit.field.preDischargeTime',
    deathDate: 'reports.audit.field.deathDate',
    male: 'reports.male',
    female: 'reports.female'
  };

  readonly entries = signal<AuditTrailEntry[]>([]);
  readonly truncated = signal(false);
  readonly unavailableSources = signal<string[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  /** Summary figures derived from the currently loaded entries only. */
  readonly uniqueUserCount = computed(() => new Set(this.entries().map((e) => e.editedBy)).size);
  readonly noTicketCount = computed(() => this.entries().filter((e) => !e.ticketNo).length);

  fromDate = this.daysAgo(30);
  toDate = this.daysAgo(0);
  selectedModule = '';
  searchText = '';

  constructor(
    private readonly http: HttpClient,
    public readonly authService: AuthService,
    private readonly router: Router,
    private readonly i18n: I18nService
  ) {}

  ngOnInit(): void {
    this.loadAuditLog();
  }

  loadAuditLog(): void {
    if (this.fromDate && this.toDate && this.fromDate > this.toDate) {
      this.errorMessage.set(this.i18n.t('reports.audit.dateOrder'));
      return;
    }
    this.isLoading.set(true);
    this.errorMessage.set('');

    let params = new HttpParams()
      .set('fromDate', this.fromDate)
      .set('toDate', this.toDate);
    if (this.selectedModule) {
      params = params.set('module', this.selectedModule);
    }
    if (this.searchText.trim()) {
      params = params.set('q', this.searchText.trim());
    }

    this.http.get<AuditTrailResponse>(`${API_BASE_URL}/audit-trail`, { params }).subscribe({
      next: (response) => {
        this.entries.set(response?.rows ?? []);
        this.truncated.set(!!response?.truncated);
        this.unavailableSources.set(response?.unavailableSources ?? []);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.entries.set([]);
        this.truncated.set(false);
        this.unavailableSources.set([]);
        this.errorMessage.set(error?.status === 403
          ? this.i18n.t('reports.audit.adminOnlyView')
          : (error?.error?.message ?? this.i18n.t('reports.audit.loadError')));
      }
    });
  }

  resetFilters(): void {
    this.fromDate = this.daysAgo(30);
    this.toDate = this.daysAgo(0);
    this.selectedModule = '';
    this.searchText = '';
    this.loadAuditLog();
  }

  moduleLabel(code: string): string {
    const match = this.modules.find((m) => m.code === code);
    return match ? this.i18n.t(match.labelKey) : code;
  }

  fieldLabel(field: string): string {
    if (!field) {
      return this.i18n.t('reports.audit.value');
    }
    const key = this.fieldLabels[field];
    return key ? this.i18n.t(key) : field;
  }

  isChanged(change: AuditTrailChange): boolean {
    return (change.before ?? '') !== (change.after ?? '');
  }

  openReport(entry: AuditTrailEntry): void {
    void this.router.navigate(['/reports/pd103'], {
      queryParams: {
        wardCode: entry.wardCode,
        reportDate: entry.reportDate
      }
    });
  }

  private daysAgo(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() - days);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
}
