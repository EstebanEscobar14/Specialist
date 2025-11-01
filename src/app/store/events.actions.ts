import { createAction, props } from '@ngrx/store';
import { SportsEvent } from '../features/events/event.model';

export const loadEvents = createAction('[Events] Load Events', props<{ matchday: number }>());

export const loadEventsSuccess = createAction(
  '[Events] Load Events Success',
  props<{ events: SportsEvent[] }>()
);

export const loadEventsFailure = createAction(
  '[Events] Load Events Failure',
  props<{ error: string }>()
);

// Seleccionar evento
export const selectEvent = createAction('[Events] Select Event', props<{ id: number }>());

export const selectEventSuccess = createAction(
  '[Events] Select Event Success',
  props<{ event: SportsEvent }>()
);

// Añadir
export const addEvent = createAction('[Events] Add Event', props<{ event: SportsEvent }>());

export const addEventSuccess = createAction(
  '[Events] Add Event Success',
  props<{ event: SportsEvent }>()
);

// Actualizar
export const updateEvent = createAction('[Events] Update Event', props<{ event: SportsEvent }>());

export const updateEventSuccess = createAction(
  '[Events] Update Event Success',
  props<{ event: SportsEvent }>()
);

// Eliminar
export const deleteEvent = createAction('[Events] Delete Event', props<{ id: number }>());

export const deleteEventSuccess = createAction(
  '[Events] Delete Event Success',
  props<{ id: number }>()
);
