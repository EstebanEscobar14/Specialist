import { createReducer, on } from '@ngrx/store';
import { initialEventsState, EventsState } from './events.state';
import * as EventsActions from './events.actions';

export const eventsReducer = createReducer(
  initialEventsState,

  // Load
  on(EventsActions.loadEvents, (state) => ({ ...state, loading: true, error: null })),
  on(EventsActions.loadEventsSuccess, (state, { events }) => ({
    ...state,
    events,
    loading: false,
  })),
  on(EventsActions.loadEventsFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),

  // Select
  on(EventsActions.selectEventSuccess, (state, { event }) => ({
    ...state,
    selectedEvent: event,
  })),

  // Add
  on(EventsActions.addEventSuccess, (state, { event }) => ({
    ...state,
    events: [...state.events, event],
  })),

  // Update
  on(EventsActions.updateEventSuccess, (state, { event }) => ({
    ...state,
    events: state.events.map((e) => (e.id === event.id ? event : e)),
    selectedEvent: event,
  })),

  // Delete
  on(EventsActions.deleteEventSuccess, (state, { id }) => ({
    ...state,
    events: state.events.filter((e) => e.id !== id),
    selectedEvent: state.selectedEvent?.id === id ? null : state.selectedEvent,
  }))
);
