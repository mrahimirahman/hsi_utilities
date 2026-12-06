import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { HisFixApiService, HisFixAuditEntry } from '../his-fix-api.service';
import { HisFixShellComponent } from '../shared/his-fix-shell.component';

interface DocumentStatusRow {
  docDetailId: number;
  encounterId: string;
  patientMrn: string;
  personName: string | null;
  reportName: string | null;
  createdDate: string | null;
  createdBy: string | null;
  statusCode: string;
  statusDetail: string | null;
}

const SLUG = 'document-status';
const SUBMITTED = '01';
const MARK_AS_ERROR = '107';

@Component({
  selector: 'app-document-status',
  standalone: true,
  imports: [CommonModule, FormsModule, HisFixShellComponent, TranslatePipe],
  templateUrl: './document-status.component.html'
})
export class DocumentStatusComponent {
  readonly rows = signal<DocumentStatusRow[]>([]);
  readonly selectedId = signal<number | null>(null);
  readonly auditEntries = signal<HisFixAuditEntry[]>([]);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly isSearching = signal(false);
  readonly isSaving = signal(false);
  readonly hasSearched = signal(false);
  readonly dryRun = signal(false);

  mrn = '';
  ticketNo = '';
  reason = '';
  private searchedMrn = '';

  constructor(private readonly api: HisFixApiService, private readonly i18n: I18nService) {}

  search(): void {
    const mrn = this.mrn.trim();
    if (!mrn) {
      this.errorMessage.set(this.i18n.t('hisfix.shell.enterMrn'));
      return;
    }
    this.isSearching.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.selectedId.set(null);
    this.dryRun.set(false);
    this.api.search<DocumentStatusRow[]>(SLUG, { mrn }).subscribe({
      next: (rows) => {
        this.searchedMrn = mrn;
        this.rows.set(rows);
        this.hasSearched.set(true);
        this.isSearching.set(false);
        this.loadAudit();
      },
      error: (error) => {
        this.rows.set([]);
        this.auditEntries.set([]);
        this.hasSearched.set(true);
        this.isSearching.set(false);
        this.errorMessage.set(error?.error?.message ?? this.i18n.t('hisfix.shell.searchFailed'));
      }
    });
  }

  selected(): DocumentStatusRow | null {
    const id = this.selectedId();
    return this.rows().find((row) => row.docDetailId === id) ?? null;
  }

  select(row: DocumentStatusRow): void {
    this.selectedId.set(row.docDetailId);
    this.dryRun.set(false);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.ticketNo = '';
    this.reason = '';
  }

  targetStatus(row: DocumentStatusRow): string {
    return row.statusCode === SUBMITTED ? MARK_AS_ERROR : SUBMITTED;
  }

  // Returns a dictionary key; the template translates it.
  actionLabel(row: DocumentStatusRow): string {
    return row.statusCode === SUBMITTED ? 'hisfix.documentStatus.actionMarkError' : 'hisfix.documentStatus.actionRevert';
  }

  confirmText(): string {
    const row = this.selected();
    return row
      ? this.i18n.t('hisfix.documentStatus.confirm', {
          action: this.i18n.t(this.actionLabel(row)),
          id: row.docDetailId,
          mrn: this.searchedMrn,
          old: row.statusCode,
          value: this.targetStatus(row)
        })
      : '';
  }

  apply(): void {
    const row = this.selected();
    if (!row) {
      return;
    }
    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.api.apply<DocumentStatusRow>(SLUG, {
      mrn: this.searchedMrn,
      docDetailId: row.docDetailId,
      expectedStatus: row.statusCode,
      ticketNo: this.ticketNo.trim(),
      reason: this.reason
    }).subscribe({
      next: (result) => {
        this.isSaving.set(false);
        this.dryRun.set(result.dryRun);
        this.ticketNo = '';
        this.reason = '';
        if (result.dryRun) {
          this.successMessage.set(this.i18n.t('hisfix.documentStatus.dryRunResult', { old: row.statusCode, value: this.targetStatus(row) }));
        } else {
          this.rows.set(this.rows().map((item) => (item.docDetailId === result.data.docDetailId ? result.data : item)));
          this.selectedId.set(null);
          this.successMessage.set(this.i18n.t('hisfix.documentStatus.success'));
          this.loadAudit();
        }
      },
      error: (error) => {
        this.isSaving.set(false);
        this.errorMessage.set(error?.error?.message ?? this.i18n.t('hisfix.shell.fixFailed'));
      }
    });
  }

  private loadAudit(): void {
    this.api.audit(SLUG, this.searchedMrn).subscribe({
      next: (entries) => this.auditEntries.set(entries),
      error: () => this.auditEntries.set([])
    });
  }
}
