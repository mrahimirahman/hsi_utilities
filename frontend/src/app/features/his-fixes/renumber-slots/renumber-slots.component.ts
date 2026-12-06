import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HisFixApiService, HisFixAuditEntry } from '../his-fix-api.service';
import { HisFixShellComponent } from '../shared/his-fix-shell.component';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';

interface SlotRow {
  reserveId: number;
  reserveIndex: number | null;
  cancelled: boolean;
  patientMrn: string | null;
  personName: string | null;
  scheduleCode: string | null;
}

interface SlotChange {
  reserveId: number;
  fromIndex: number | null;
  toIndex: number;
}

interface SlotSearchResult {
  rows: SlotRow[];
  changes: SlotChange[];
}

interface Option {
  code: string;
  name: string | null;
  hidden: boolean;
}

const SLUG = 'renumber-slots';

@Component({
  selector: 'app-renumber-slots',
  standalone: true,
  imports: [CommonModule, FormsModule, HisFixShellComponent, TranslatePipe],
  templateUrl: './renumber-slots.component.html'
})
export class RenumberSlotsComponent implements OnInit {
  readonly schedules = signal<Option[]>([]);
  readonly resources = signal<Option[]>([]);
  readonly rows = signal<SlotRow[]>([]);
  readonly changes = signal<SlotChange[]>([]);
  readonly auditEntries = signal<HisFixAuditEntry[]>([]);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly isSearching = signal(false);
  readonly isSaving = signal(false);
  readonly hasSearched = signal(false);
  readonly dryRun = signal(false);

  scheduleCode = '';
  resourceCode = '';
  date = '';
  ticketNo = '';
  reason = '';
  // Selection the displayed rows/plan belong to; apply always uses this, not the live form fields.
  private searched: { resourceCode: string; date: string; scheduleCode: string } | null = null;

  constructor(private readonly api: HisFixApiService, private readonly i18n: I18nService) {}

  ngOnInit(): void {
    this.api.lookup<Option[]>(SLUG, 'schedules').subscribe({
      next: (list) => this.schedules.set(list),
      error: (error) => this.errorMessage.set(error?.error?.message ?? this.i18n.t('hisfix.renumberSlots.schedulesLoadFailed'))
    });
  }

  onScheduleChange(code: string): void {
    this.scheduleCode = code;
    this.resourceCode = '';
    this.resources.set([]);
    this.resetResults();
    if (!code) {
      return;
    }
    this.api.lookup<Option[]>(SLUG, `resources?scheduleCode=${encodeURIComponent(code)}`).subscribe({
      next: (list) => this.resources.set(list),
      error: (error) => this.errorMessage.set(error?.error?.message ?? this.i18n.t('hisfix.renumberSlots.resourcesLoadFailed'))
    });
  }

  onSelectionChange(): void {
    this.resetResults();
  }

  search(): void {
    if (!this.scheduleCode || !this.resourceCode || !this.date) {
      this.errorMessage.set(this.i18n.t('hisfix.renumberSlots.selectionRequired'));
      return;
    }
    const selection = { resourceCode: this.resourceCode, date: this.date, scheduleCode: this.scheduleCode };
    this.isSearching.set(true);
    this.resetResults();
    this.api.search<SlotSearchResult>(SLUG, selection).subscribe({
      next: (result) => {
        this.searched = selection;
        this.rows.set(result.rows);
        this.changes.set(result.changes);
        this.hasSearched.set(true);
        this.isSearching.set(false);
        this.loadAudit();
      },
      error: (error) => {
        this.hasSearched.set(true);
        this.isSearching.set(false);
        this.errorMessage.set(error?.error?.message ?? this.i18n.t('hisfix.shell.searchFailed'));
      }
    });
  }

  changeFor(row: SlotRow): SlotChange | null {
    return this.changes().find((change) => change.reserveId === row.reserveId) ?? null;
  }

  canApply(): boolean {
    return this.searched !== null && this.changes().length > 0;
  }

  confirmText(): string {
    const s = this.searched;
    return s
      ? this.i18n.t('hisfix.renumberSlots.confirm', { n: this.changes().length, resource: s.resourceCode, date: s.date, schedule: s.scheduleCode })
      : '';
  }

  apply(): void {
    const s = this.searched;
    if (!s || this.changes().length === 0) {
      return;
    }
    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    const count = this.changes().length;
    this.api.apply<SlotSearchResult>(SLUG, {
      resourceCode: s.resourceCode,
      date: s.date,
      scheduleCode: s.scheduleCode,
      expectedChanges: this.changes(),
      ticketNo: this.ticketNo.trim(),
      reason: this.reason
    }).subscribe({
      next: (result) => {
        this.isSaving.set(false);
        this.dryRun.set(result.dryRun);
        this.ticketNo = '';
        this.reason = '';
        if (result.dryRun) {
          this.successMessage.set(this.i18n.t('hisfix.renumberSlots.dryRunDone', { n: count }));
        } else {
          this.rows.set(result.data.rows);
          this.changes.set(result.data.changes);
          this.successMessage.set(this.i18n.t('hisfix.renumberSlots.success', { n: count }));
          this.loadAudit();
        }
      },
      error: (error) => {
        this.isSaving.set(false);
        this.errorMessage.set(error?.error?.message ?? this.i18n.t('hisfix.shell.fixFailed'));
      }
    });
  }

  private resetResults(): void {
    this.rows.set([]);
    this.changes.set([]);
    this.auditEntries.set([]);
    this.searched = null;
    this.hasSearched.set(false);
    this.dryRun.set(false);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.ticketNo = '';
    this.reason = '';
  }

  private loadAudit(): void {
    if (!this.searched) {
      return;
    }
    this.api.lookup<HisFixAuditEntry[]>(SLUG, `audit?resource=${encodeURIComponent(this.searched.resourceCode)}`).subscribe({
      next: (entries) => this.auditEntries.set(entries),
      error: () => this.auditEntries.set([])
    });
  }
}
