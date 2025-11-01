import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map, tap } from 'rxjs';
import { EventResponse, EventStatus, SportsEvent } from '../../features/events/event.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LocalEventsService {
  private readonly baseUrl = environment.apiUrl;
  private readonly storageKey = 'sports_events';
  private readonly isDev = !environment.production;

  constructor(private http: HttpClient) {}

  private loadEvents(): Observable<SportsEvent[]> {
    const cached = sessionStorage.getItem(this.storageKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      console.log('📦 Datos cargados desde sessionStorage:', parsed);
      return of(parsed);
    }

    console.log('🌍 Cargando desde backend:', this.baseUrl);
    return this.http.get<any>(this.baseUrl).pipe(
      map(data => {
        const events: SportsEvent[] = Array.isArray(data)
          ? data
          : Array.isArray(data.laliga)
          ? data.laliga
          : [];
        console.log('🗂️ Datos recibidos desde JSON mock:', events);
        return this.enrich(events);
      }),
      tap(events => {
        console.log('💾 Guardando en sessionStorage:', events);
        sessionStorage.setItem(this.storageKey, JSON.stringify(events));
      })
    );
  }

 private enrich(events: SportsEvent[]): SportsEvent[] {
  const hoy = new Date();
  const enriched = events.map(e => {
    const fecha = new Date(e.date);
    if (this.isDev && fecha < hoy && e.score.home === 0 && e.score.away === 0) {
      const home = Math.floor(Math.random() * 4);
      const away = Math.floor(Math.random() * 4);
      return { ...e, score: { home, away }, status: 'completed' as EventStatus };
    }
    return e;
  });
  console.log('✨ Eventos enriquecidos:', enriched);
  return enriched;
}

  getEvents(page = 1, limit = 10): Observable<EventResponse> {
    console.log('📅 Solicitando jornada:', page);
    return this.loadEvents().pipe(
      map(events => {
        const total = events.length;
        const totalPages = Math.ceil(total / limit);
        const start = (page - 1) * limit;
        const paginated = events.slice(start, start + limit);
        console.log('📊 Página', page, 'con', paginated.length, 'eventos');
        return { laliga: paginated, total, current_page: page, total_pages: totalPages };
      })
    );
  }

  getEventById(id: number): Observable<SportsEvent | undefined> {
    console.log('🔍 Buscando evento por ID:', id);
    const cached = sessionStorage.getItem(this.storageKey);

    if (cached) {
      const list = JSON.parse(cached) as SportsEvent[];
      console.log('🧠 Cache actual:', list);
      const found = list.find(e => Number(e.id) === id);
      console.log('✅ Resultado desde cache:', found);
      return of(found);
    }

    console.log('🌍 No hay cache, cargando desde JSON...');
    return this.http.get<any>(this.baseUrl).pipe(
      map(data => {
        const events: SportsEvent[] = Array.isArray(data)
          ? data
          : Array.isArray(data.laliga)
          ? data.laliga
          : [];
        console.log('🗂️ Eventos recibidos desde red:', events);
        const enriched = this.enrich(events);
        sessionStorage.setItem(this.storageKey, JSON.stringify(enriched));
        const found = enriched.find(e => Number(e.id) === id);
        console.log('✅ Evento encontrado tras recarga:', found);
        return found;
      })
    );
  }

  updateEvent(updated: SportsEvent): Observable<SportsEvent> {
    console.log('✏️ Actualizando evento:', updated);
    const data = sessionStorage.getItem(this.storageKey);
    if (!data) return of(updated);
    const list = JSON.parse(data) as SportsEvent[];
    const index = list.findIndex(e => e.id === updated.id);
    if (index !== -1) list[index] = { ...updated };
    sessionStorage.setItem(this.storageKey, JSON.stringify(list));
    console.log('💾 Evento actualizado en sessionStorage');
    return of(updated);
  }

  deleteEvent(id: number): Observable<void> {
    console.log('🗑️ Eliminando evento ID:', id);
    const data = sessionStorage.getItem(this.storageKey);
    if (!data) return of(void 0);
    const list = JSON.parse(data) as SportsEvent[];
    const filtered = list.filter(e => e.id !== id);
    sessionStorage.setItem(this.storageKey, JSON.stringify(filtered));
    console.log('🧹 Eliminado y guardado nueva lista');
    return of(void 0);
  }

  createEvent(event: SportsEvent): Observable<SportsEvent> {
    console.log('➕ Creando evento nuevo:', event);
    const data = sessionStorage.getItem(this.storageKey);
    const list = data ? (JSON.parse(data) as SportsEvent[]) : [];
    const newId = list.length ? Math.max(...list.map(e => e.id)) + 1 : 1;
    const created = { ...event, id: newId };
    list.push(created);
    sessionStorage.setItem(this.storageKey, JSON.stringify(list));
    console.log('🎉 Evento creado y almacenado:', created);
    return of(created);
  }
}
