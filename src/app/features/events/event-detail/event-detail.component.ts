import { Component, OnInit, signal, inject, effect } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectSelectedEvent } from '../../../store/events.selectors';
import { updateEvent, deleteEvent, selectEvent } from '../../../store/events.actions';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogComponent } from '../../../core/components/dialog/dialog.component';
import { DialogConfig, DialogType } from '../../../core/components/dialog/dialog.model';
import { DIALOG_MESSAGES } from '../../../core/components/dialog/dialog.constants';
import { SportsEvent } from '../event.model';
import { AVAILABLE_STADIUMS, AVAILABLE_TEAMS } from '../../../core/constants/data.constants';
import { DEFAULT_FALLBACK_IMAGE } from '../../../core/components/dialog/dialog.model';
import * as L from 'leaflet';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [DialogComponent],
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss'],
})
export class EventDetailComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private storeEvent = this.store.selectSignal(selectSelectedEvent);
  localEvent = signal<SportsEvent | null>(null);

  constructor() {
    effect(() => {
      const event = this.storeEvent();
      if (event) {
        this.localEvent.set(structuredClone(event));
      }
    });
  }

  // Usa localEvent en la vista
  event = this.localEvent;

  isEditing = signal(false);
  showDialog = signal(false);
  dialogConfig = signal<DialogConfig | null>(null);
  stadiums = AVAILABLE_STADIUMS;
  teams = AVAILABLE_TEAMS;
  private map?: L.Map;
  private marker?: L.Marker;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (isNaN(id)) {
      this.router.navigate(['/not-found']);
      return;
    }
    this.store.dispatch(selectEvent({ id }));
  }

  toggleEdit(): void {
    this.isEditing.update((v) => !v);
    const e = this.localEvent();
    if (!e?.stadium) return;
    setTimeout(() => this.initMap(e.stadium), 0);
  }

  saveChanges(): void {
    const e = this.localEvent();
    if (!e) return;
    this.dialogConfig.set(DIALOG_MESSAGES.edit.confirm);
    this.showDialog.set(true);
  }

  confirmDelete(): void {
    this.dialogConfig.set(DIALOG_MESSAGES.delete.confirm);
    this.showDialog.set(true);
  }

  onDialogConfirm(): void {
    const cfg = this.dialogConfig();
    const e = this.localEvent();
    if (!e || !cfg) return;

    if (cfg.title === DIALOG_MESSAGES.edit.confirm.title) {
      this.store.dispatch(updateEvent({ event: e }));
    } else if (cfg.title === DIALOG_MESSAGES.delete.confirm.title) {
      this.store.dispatch(deleteEvent({ id: e.id }));
    }

    this.dialogConfig.set({
      title: 'Éxito',
      text: 'Operación completada',
      type: DialogType.SUCCESS,
    });

    setTimeout(() => {
      this.showDialog.set(false);
      this.isEditing.set(false);
      this.router.navigate(['/events']);
    }, 1500);
  }

  onDialogCancel(): void {
    this.showDialog.set(false);
  }

  onImgError(ev: Event): void {
    (ev.target as HTMLImageElement).src = DEFAULT_FALLBACK_IMAGE;
  }

  updateDate(ev: Event): void {
    this.localEvent.update((e) => ({ ...e!, date: (ev.target as HTMLInputElement).value }));
  }

  updateTime(ev: Event): void {
    this.localEvent.update((e) => ({ ...e!, time: (ev.target as HTMLInputElement).value }));
  }

  updateStadium(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value;
    this.localEvent.update((e) => ({ ...e!, stadium: value }));
    this.initMap(value);
  }

  updateHomeTeamName(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value;
    this.localEvent.update((e) => ({
      ...e!,
      homeTeam: { ...e!.homeTeam, name: value },
    }));
  }

  updateAwayTeamName(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value;
    this.localEvent.update((e) => ({
      ...e!,
      awayTeam: { ...e!.awayTeam, name: value },
    }));
  }

  updateHomeTeamLogo(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value || DEFAULT_FALLBACK_IMAGE;
    this.localEvent.update((e) => ({
      ...e!,
      homeTeam: { ...e!.homeTeam, logo: value },
    }));
  }

  updateAwayTeamLogo(ev: Event): void {
    const value = (ev.target as HTMLInputElement).value || DEFAULT_FALLBACK_IMAGE;
    this.localEvent.update((e) => ({
      ...e!,
      awayTeam: { ...e!.awayTeam, logo: value },
    }));
  }

  updateScoreHome(ev: Event): void {
    const value = Math.max(0, Number((ev.target as HTMLInputElement).value));
    this.localEvent.update((e) => ({
      ...e!,
      score: { ...e!.score, home: value },
    }));
  }

  updateScoreAway(ev: Event): void {
    const value = Math.max(0, Number((ev.target as HTMLInputElement).value));
    this.localEvent.update((e) => ({
      ...e!,
      score: { ...e!.score, away: value },
    }));
  }

  updateStatus(ev: Event): void {
    const value = (ev.target as HTMLSelectElement).value as 'completed' | 'upcoming' | 'suspended';
    this.localEvent.update((e) => ({ ...e!, status: value }));
  }

  private initMap(stadiumName: string): void {
    const stadium = AVAILABLE_STADIUMS.find(
      (s) => s.name.toLowerCase().trim() === stadiumName.toLowerCase().trim()
    );
    if (!stadium) return;

    setTimeout(() => {
      const center: L.LatLngExpression = [stadium.lat, stadium.lng];
      if (!this.map) {
        this.map = L.map('map', { center, zoom: 14, zoomControl: false });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap contributors',
        }).addTo(this.map);
      } else {
        this.map.setView(center, 14);
      }
      const icon = L.icon({
        iconUrl: '/media/marker-icon.png',
        shadowUrl: '/media/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      });
      if (this.marker) this.marker.remove();
      this.marker = L.marker(center, { icon }).addTo(this.map).bindPopup(stadium.name);
    }, 0);
  }
}
