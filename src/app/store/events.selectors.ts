import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EventsState } from './events.state';

export const selectEventsState = createFeatureSelector<EventsState>('events');

export const selectEvents = createSelector(selectEventsState, (state) => state.events);

export const selectSelectedEvent = createSelector(
  selectEventsState,
  (state) => state.selectedEvent
);

export const selectLoading = createSelector(selectEventsState, (state) => state.loading);
