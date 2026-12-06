import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { HisFixApiService, HisFixAuditEntry } from '../his-fix-api.service';
import { HisFixShellComponent } from '../shared/his-fix-shell.component';

interface BirthTimeRow {
  patientId: number;
  personId: number;
  patientMrn: string;
  personName: string | null;
  personBirthdate: string | null;
  personBirthtime: string;
}

const SLUG = 'birth-time';

@Component({
  selector: 'app-birth-time',
  standalone: true,
  imports: [CommonModule, FormsModule, HisFixShellComponent, TranslatePipe],
  templateUrl: './birth-time.component.html'
})
export class BirthTimeComponent {
  readonly rows = signal<BirthTimeRow[]>([]);
  readonly selected = signal<BirthTimeRow | null>(null);
  readonly auditEntries = signal<HisFixAuditEntry[]>([]);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly isSearching = signal(false);
  readonly isSaving = signal(false);
  readonly hasSearched = signal(false);
  readonly dryRun = signal(false);

  mrn = '';
  newBirthTime = '';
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
    this.selected.set(null);
    this.dryRun.set(false);
    this.api.search<BirthTimeRow[]>(SLUG, { mrn }).subscribe({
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

  select(row: BirthTimeRow): void {
    this.selected.set(row);
    this.dryRun.set(false);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.newBirthTime = row.personBirthtime ?? '';
    this.ticketNo = '';
    this.reason = '';
  }

  canApply(): boolean {
    const row = this.selected();
    return !!row && !!this.newBirthTime && this.newBirthTime !== (row.personBirthtime ?? '');
  }

  confirmText(): string {
    const row = this.selected();
    return row
      ? this.i18n.t('hisfix.birthTime.confirm', {
          mrn: row.patientMrn,
          personId: row.personId,
          old: row.personBirthtime || this.i18n.t('hisfix.shell.empty'),
          value: this.newBirthTime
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
    this.api.apply<BirthTimeRow>(SLUG, {
      patientId: row.patientId,
      personId: row.personId,
      expectedBirthTime: row.personBirthtime ?? '',
      newBirthTime: this.newBirthTime,
      ticketNo: this.ticketNo.trim(),
      reason: this.reason
    }).subscribe({
      next: (result) => {
        this.isSaving.set(false);
        this.dryRun.set(result.dryRun);
        this.ticketNo = '';
        this.reason = '';
        if (result.dryRun) {
          this.successMessage.set(this.i18n.t('hisfix.birthTime.dryRunResult', {
            old: row.personBirthtime || this.i18n.t('hisfix.shell.empty'),
            value: result.data.personBirthtime
          }));
        } else {
          this.rows.set(this.rows().map((item) => (item.patientId === row.patientId ? result.data : item)));
          this.selected.set(null);
          this.successMessage.set(this.i18n.t('hisfix.birthTime.success'));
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
