import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { LocalEventsService } from '../../core/services/local-events.service';
import { SportsEvent } from './event.model';
import { selectEvents, selectLoading } from '../../store/events.selectors';
import { DEFAULT_FALLBACK_IMAGE } from '../../core/components/dialog/dialog.model';
import { filter } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { loadEvents } from '../../store/events.actions';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.scss'],
})
export class EventsComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  events = this.store.selectSignal(selectEvents);
  loading = this.store.selectSignal(selectLoading);
  currentPage = signal(1);
  totalPages = signal(38);
  jornadas = signal<number[]>(Array.from({ length: 38 }, (_, i) => i + 1));
  ngOnInit(): void {
    const jornadaActual = this.calcularJornadaActual();
    this.currentPage.set(jornadaActual);
    this.loadEvents(jornadaActual);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.loadEvents(this.currentPage());
    });
  }

  loadEvents(page: number): void {
    this.store.dispatch(loadEvents({ matchday: page }));
    this.currentPage.set(page);
  }

  private calcularJornadaActual(): number {
    const fechaInicio = new Date('2025-08-15');
    const hoy = new Date();
    const diffDias = (hoy.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24);
    const jornada = Math.ceil(diffDias / 7);
    return Math.min(Math.max(jornada, 1), 38);
  }

  onSelectJornada(event: Event): void {
    const jornada = Number((event.target as HTMLSelectElement).value);
    this.loadEvents(jornada);
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.loadEvents(this.currentPage() + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.loadEvents(this.currentPage() - 1);
    }
  }

  onImgError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.src = DEFAULT_FALLBACK_IMAGE;
  }

  goToDetail(id: number): void {
    this.router.navigate(['/events', id]);
  }
}
