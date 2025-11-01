import { SportsEvent } from '../features/events/event.model';

export interface EventsState {
  events: SportsEvent[];
  selectedEvent: SportsEvent | null;
  loading: boolean;
  error: string | null;
}

export const initialEventsState: EventsState = {
  events: [],
  selectedEvent: null,
  loading: false,
  error: null,
};
