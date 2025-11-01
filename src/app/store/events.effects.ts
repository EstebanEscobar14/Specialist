import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as EventsActions from './events.actions';
import { LocalEventsService } from '../core/services/local-events.service';

@Injectable()
export class EventsEffects {
  private actions$ = inject(Actions);
  private eventsService = inject(LocalEventsService);
  loadEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EventsActions.loadEvents),
      mergeMap(({ matchday }) =>
        this.eventsService.getEvents(matchday).pipe(
          map((res) => EventsActions.loadEventsSuccess({ events: res.laliga })),
          catchError((error) => of(EventsActions.loadEventsFailure({ error: error.message })))
        )
      )
    )
  );

  selectEvent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EventsActions.selectEvent),
      mergeMap(({ id }) =>
        this.eventsService.getEventById(id).pipe(
          map((event) =>
            event
              ? EventsActions.selectEventSuccess({ event })
              : EventsActions.loadEventsFailure({ error: 'Event not found' })
          ),
          catchError(() => of(EventsActions.loadEventsFailure({ error: 'Event not found' })))
        )
      )
    )
  );

  addEvent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EventsActions.addEvent),
      mergeMap(({ event }) =>
        this.eventsService.createEvent(event).pipe(
          map((newEvent) => EventsActions.addEventSuccess({ event: newEvent })),
          catchError((error) => of(EventsActions.loadEventsFailure({ error: error.message })))
        )
      )
    )
  );

  updateEvent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EventsActions.updateEvent),
      mergeMap(({ event }) =>
        this.eventsService.updateEvent(event).pipe(
          map((updated) => EventsActions.updateEventSuccess({ event: updated })),
          catchError((error) => of(EventsActions.loadEventsFailure({ error: error.message })))
        )
      )
    )
  );

  deleteEvent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EventsActions.deleteEvent),
      mergeMap(({ id }) =>
        this.eventsService.deleteEvent(id).pipe(
          map(() => EventsActions.deleteEventSuccess({ id })),
          catchError((error) => of(EventsActions.loadEventsFailure({ error: error.message })))
        )
      )
    )
  );
}
