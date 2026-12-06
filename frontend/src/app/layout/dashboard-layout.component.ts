import { Component, DestroyRef, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { AiAssistantComponent } from '../features/assistant/ai-assistant.component';
import { I18nService } from '../core/i18n/i18n.service';
import { LanguageToggleComponent } from '../core/i18n/language-toggle.component';
import { TranslatePipe } from '../core/i18n/translate.pipe';

// label, shortLabel and group are i18n keys. An item has either a route (in-app) or an href (opens in a new tab).
interface MenuItem {
  label: string;
  shortLabel: string;
  route?: string;
  href?: string;
  icon: string;
  requiresAdmin?: boolean;
  exact?: boolean;
  group?: string;
}

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, AiAssistantComponent, LanguageToggleComponent, TranslatePipe],
  templateUrl: './dashboard-layout.component.html',
  styleUrl: './dashboard-layout.component.css'
})
export class DashboardLayoutComponent {
  readonly menuItems: MenuItem[] = [
    { label: 'layout.menu.reports', shortLabel: 'layout.menuShort.reports', route: '/reports', icon: 'query_stats' },
    { label: 'layout.menu.discharge', shortLabel: 'layout.menuShort.discharge', route: '/discharge-date', icon: 'schedule' },
    { label: 'layout.menu.death', shortLabel: 'layout.menuShort.death', route: '/death-date', icon: 'event_busy' },
    { label: 'layout.menu.tickets', shortLabel: 'layout.menuShort.tickets', route: '/ticket-report', icon: 'confirmation_number', requiresAdmin: true },
    { label: 'layout.menu.audit', shortLabel: 'layout.menuShort.audit', route: '/reports/audit', icon: 'verified_user', requiresAdmin: true },
    { label: 'layout.menu.completeTransfer', shortLabel: 'layout.menuShort.completeTransfer', route: '/fix/complete-transfer', icon: 'move_down', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.unlockDocument', shortLabel: 'layout.menuShort.unlockDocument', route: '/fix/unlock-document', icon: 'lock_open', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.birthTime', shortLabel: 'layout.menuShort.birthTime', route: '/fix/birth-time', icon: 'child_care', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.documentStatus', shortLabel: 'layout.menuShort.documentStatus', route: '/fix/document-status', icon: 'rule', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.encounterActive', shortLabel: 'layout.menuShort.encounterActive', route: '/fix/encounter-active', icon: 'toggle_on', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.bedClass', shortLabel: 'layout.menuShort.bedClass', route: '/fix/bed-class', icon: 'bed', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.renumberSlots', shortLabel: 'layout.menuShort.renumberSlots', route: '/fix/renumber-slots', icon: 'format_list_numbered', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.scheduleVisibility', shortLabel: 'layout.menuShort.scheduleVisibility', route: '/fix/schedule-visibility', icon: 'visibility', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.multiWard', shortLabel: 'layout.menuShort.multiWard', route: '/fix/multi-ward', icon: 'call_split', requiresAdmin: true, group: 'layout.group.hisFix' },
    { label: 'layout.menu.manual', shortLabel: 'layout.menuShort.manual', href: 'assets/manual/manual-pengguna-hsi-utilities.pdf', icon: 'menu_book', group: 'layout.group.help' }
  ];

  readonly currentDateLabel = computed(() => this.formatCurrentDate(this.i18n.locale()));
  readonly currentHijriLabel = computed(() => this.formatCurrentHijriDate(this.i18n.locale()));
  readonly drawerOpen = signal(false);
  readonly currentSection = signal('');

  constructor(
    public readonly authService: AuthService,
    private readonly router: Router,
    private readonly i18n: I18nService,
    destroyRef: DestroyRef
  ) {
    this.currentSection.set(this.sectionFor(this.router.url));
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe((event) => {
        this.currentSection.set(this.sectionFor(event.urlAfterRedirects));
        this.drawerOpen.set(false);
      });
  }

  visibleMenuItems(): MenuItem[] {
    const role = this.authService.currentUser()?.role ?? '';
    return this.menuItems.filter((item) => !item.requiresAdmin || role === 'ADMIN');
  }

  // Heading to render above this item: only when its group differs from the previous visible item's.
  groupHeading(items: MenuItem[], index: number): string | null {
    const group = items[index].group;
    return group && group !== items[index - 1]?.group ? group : null;
  }

  isActive(item: MenuItem): boolean {
    if (!item.route) {
      return false;
    }
    const url = this.router.url.split('?')[0];
    if (item.route === '/reports') {
      // Audit Log lives under /reports but has its own menu entry.
      return url.startsWith('/reports') && !url.startsWith('/reports/audit');
    }
    return url === item.route || url.startsWith(item.route + '/');
  }

  canUseAiAssistant(): boolean {
    return this.authService.currentUser()?.role === 'ADMIN';
  }

  initials(): string {
    const name = this.authService.currentUser()?.fullName ?? '';
    const parts = name.split(/\s+/).filter((part) => part && !/^(bin|binti|bt|b\.?)$/i.test(part));
    return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';
  }

  toggleDrawer(): void {
    this.drawerOpen.update((open) => !open);
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      void this.router.navigate(['/login']);
    });
  }

  private sectionFor(url: string): string {
    const path = url.split('?')[0];
    const match = this.menuItems
      .filter((item): item is MenuItem & { route: string } => !!item.route)
      .sort((a, b) => b.route.length - a.route.length)
      .find((item) => path === item.route || path.startsWith(item.route + '/'));
    return match?.label ?? '';
  }

  private formatCurrentDate(locale: string): string {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date());
  }

  private formatCurrentHijriDate(locale: string): string {
    const label = new Intl.DateTimeFormat(locale + '-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());

    // ms-MY ends the year with "H", en-GB with "AH"; normalise to one suffix per language.
    const suffix = locale === 'ms-MY' ? ' H' : ' AH';
    return label.replace(/\s*(AH|H)$/i, '').trim() + suffix;
  }
}
