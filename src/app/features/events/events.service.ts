import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { EventResponse, SportsEvent } from './event.model';
import { environment } from '../../../environments/environment.prod';


@Injectable({
  providedIn: 'root'
})
export class EventsService {
  private readonly baseUrl = environment.apiUrl;
  private readonly isDev = !environment.production;

  constructor(private http: HttpClient) {}

  getEvents(page = 1, limit = 10): Observable<EventResponse> {
    return this.http.get<SportsEvent[]>(this.baseUrl).pipe(
      map((events: SportsEvent[]) => {
        const hoy = new Date();

        const corregidos: SportsEvent[] = events.map(e => {
          const fechaPartido = new Date(e.date);

          if (
            this.isDev &&
            fechaPartido < hoy &&
            e.score.home === 0 &&
            e.score.away === 0
          ) {
            const home = Math.floor(Math.random() * 4);
            const away = Math.floor(Math.random() * 4);
            return {
              ...e,
              score: { home, away },
              status: 'completed'
            } as SportsEvent;
          }

          return e;
        });

        const total = corregidos.length;
        const totalPages = Math.ceil(total / limit);
        const start = (page - 1) * limit;
        const paginated = corregidos.slice(start, start + limit);

        return {
          laliga: paginated,
          total,
          current_page: page,
          total_pages: totalPages
        } as EventResponse;
      })
    );
  }

  getEventById(id: number): Observable<SportsEvent> {
    return this.http.get<SportsEvent>(`${this.baseUrl}/${id}`);
  }

  getByMatchday(matchday: number): Observable<SportsEvent[]> {
    return this.http.get<SportsEvent[]>(`${this.baseUrl}?matchday=${matchday}`).pipe(
      map((events: SportsEvent[]) =>
        events.map(e => {
          const fechaPartido = new Date(e.date);
          const hoy = new Date();

          if (
            this.isDev &&
            fechaPartido < hoy &&
            e.score.home === 0 &&
            e.score.away === 0
          ) {
            const home = Math.floor(Math.random() * 4);
            const away = Math.floor(Math.random() * 4);
            return {
              ...e,
              score: { home, away },
              status: 'completed'
            } as SportsEvent;
          }

          return e;
        })
      )
    );
  }

  getByDay(date: string): Observable<SportsEvent[]> {
    return this.http.get<SportsEvent[]>(this.baseUrl).pipe(
      map((events: SportsEvent[]) =>
        events
          .filter(e => e.date === date)
          .map(e => {
            const fechaPartido = new Date(e.date);
            const hoy = new Date();

            if (
              this.isDev &&
              fechaPartido < hoy &&
              e.score.home === 0 &&
              e.score.away === 0
            ) {
              const home = Math.floor(Math.random() * 4);
              const away = Math.floor(Math.random() * 4);
              return {
                ...e,
                score: { home, away },
                status: 'completed'
              } as SportsEvent;
            }

            return e;
          })
      )
    );
  }


// updateEvent(event: SportsEvent): Observable<SportsEvent> {
//   return this.http.put<SportsEvent>(`${this.baseUrl}/${event.id}`, event);
// }

// deleteEvent(id: number): Observable<void> {
//   return this.http.delete<void>(`${this.baseUrl}/${id}`);
// }
// createEvent(event: SportsEvent): Observable<SportsEvent> {
//   return this.http.post<SportsEvent>(this.baseUrl, event);
// }


}
