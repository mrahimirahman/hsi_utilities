import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { DashboardLayoutComponent } from './layout/dashboard-layout.component';
import { DashboardHomeComponent } from './features/dashboard/dashboard-home.component';
import { MaintenanceRequestsComponent } from './features/maintenance/maintenance-requests.component';
import { InpatientReportComponent } from './features/reports/inpatient-report.component';
import { ReportAuditLogComponent } from './features/reports/report-audit-log.component';
import { ReportsMenuComponent } from './features/reports/reports-menu.component';
import { ReportPlaceholderComponent } from './features/reports/report-placeholder.component';
import { DamaDiagnosisReportComponent } from './features/reports/dama-diagnosis-report.component';
import { DischargeDateComponent } from './features/discharge-date/discharge-date.component';
import { CompleteTransferComponent } from './features/his-fixes/complete-transfer/complete-transfer.component';
import { BirthTimeComponent } from './features/his-fixes/birth-time/birth-time.component';
import { DocumentStatusComponent } from './features/his-fixes/document-status/document-status.component';
import { EncounterActiveComponent } from './features/his-fixes/encounter-active/encounter-active.component';
import { BedClassComponent } from './features/his-fixes/bed-class/bed-class.component';
import { ScheduleVisibilityComponent } from './features/his-fixes/schedule-visibility/schedule-visibility.component';
import { MultiWardComponent } from './features/his-fixes/multi-ward/multi-ward.component';
import { RenumberSlotsComponent } from './features/his-fixes/renumber-slots/renumber-slots.component';
import { UnlockDocumentComponent } from './features/his-fixes/unlock-document/unlock-document.component';
import { TicketReportComponent } from './features/tickets/ticket-report.component';

export const appRoutes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'reports' },
      { path: 'dashboard', component: DashboardHomeComponent },
      { path: 'requests', component: MaintenanceRequestsComponent },
      { path: 'reports', component: ReportsMenuComponent },
      { path: 'reports/pd103', component: InpatientReportComponent },
      {
        path: 'reports/lean',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.lean.title',
          reportDescription: 'reports.lean.description',
          reportStatus: 'reports.lean.status'
        }
      },
      {
        path: 'reports/admission-etd',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.admissionEtd.title',
          reportDescription: 'reports.admissionEtd.description',
          reportStatus: 'reports.admissionEtd.status'
        }
      },
      {
        path: 'reports/dama-diagnosis',
        component: DamaDiagnosisReportComponent
      },
      {
        path: 'reports/referral-emergency-psychiatry',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.referralEmergency.title',
          reportDescription: 'reports.referralEmergency.description',
          reportStatus: 'reports.referralEmergency.status'
        }
      },
      {
        path: 'reports/referral-other-departments-psychiatry',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.referralOther.title',
          reportDescription: 'reports.referralOther.description',
          reportStatus: 'reports.referralOther.status'
        }
      },
      {
        path: 'reports/active-user-ids',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.activeUsers.title',
          reportDescription: 'reports.activeUsers.description',
          reportStatus: 'reports.activeUsers.status'
        }
      },
      {
        path: 'reports/discharge-summary-exception',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.dischargeSummary.title',
          reportDescription: 'reports.dischargeSummary.description',
          reportStatus: 'reports.dischargeSummary.status'
        }
      },
      {
        path: 'reports/referral-case-breakdown',
        component: ReportPlaceholderComponent,
        data: {
          reportTitle: 'reports.referralBreakdown.title',
          reportDescription: 'reports.referralBreakdown.description',
          reportStatus: 'reports.referralBreakdown.status'
        }
      },
      { path: 'reports/audit', component: ReportAuditLogComponent },
      { path: 'discharge-date', component: DischargeDateComponent },
      { path: 'death-date', component: DischargeDateComponent, data: { mode: 'DEATH' } },
      { path: 'ticket-report', component: TicketReportComponent },
      { path: 'fix/complete-transfer', component: CompleteTransferComponent },
      { path: 'fix/unlock-document', component: UnlockDocumentComponent },
      { path: 'fix/birth-time', component: BirthTimeComponent },
      { path: 'fix/document-status', component: DocumentStatusComponent },
      { path: 'fix/encounter-active', component: EncounterActiveComponent },
      { path: 'fix/bed-class', component: BedClassComponent },
      { path: 'fix/renumber-slots', component: RenumberSlotsComponent },
      { path: 'fix/schedule-visibility', component: ScheduleVisibilityComponent },
      { path: 'fix/multi-ward', component: MultiWardComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];

