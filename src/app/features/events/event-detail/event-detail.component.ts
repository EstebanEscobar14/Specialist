import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as L from 'leaflet';

import {
  ALLOWED_IMAGE_EXTENSIONS,
  DEFAULT_FALLBACK_IMAGE,
  DialogConfig,
  DialogType,
} from '../../../core/components/dialog/dialog.model';
import { DIALOG_MESSAGES } from '../../../core/components/dialog/dialog.constants';
import { DialogComponent } from '../../../core/components/dialog/dialog.component';
import { EventsService } from '../events.service';
import { SportsEvent } from '../event.model';
import {
  StadiumLocation,
  AVAILABLE_STADIUMS,
  AVAILABLE_TEAMS,
} from '../../../core/constants/data.constants';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss'],
  imports: [DialogComponent],
})
export class EventDetailComponent implements OnInit {
  event = signal<SportsEvent | null>(null);
  isEditing = signal(false);
  showDialog = signal(false);
  dialogConfig = signal<DialogConfig | null>(null);

  stadiums = AVAILABLE_STADIUMS;
  teams = AVAILABLE_TEAMS;

  private map?: L.Map;
  private marker?: L.Marker;

  constructor(
    private route: ActivatedRoute,
    private eventsService: EventsService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.eventsService.getEventById(id).subscribe({
        next: (res) => {
          this.event.set(res);
          this.initMapForStadium(res.stadium);
        },
        error: (err) => console.error('Error cargando evento', err),
      });
    }
  }

  toggleEdit(): void {
    this.isEditing.update((v) => !v);
    const e = this.event();
    if (this.isEditing() && e?.stadium) {
      this.initMapForStadium(e.stadium);
    }
  }

  // 🔹 VALIDACIÓN DE LOGOS
  private isValidExtension(url: string): boolean {
    const lastPart = url.split('?')[0].split('#')[0];
    const ext = lastPart.split('.').pop()?.toLowerCase() ?? '';
    return ALLOWED_IMAGE_EXTENSIONS.includes(ext);
  }

  private validateLogo(url: string): boolean {
    if (!url) {
      this.dialogConfig.set(DIALOG_MESSAGES.validation.logoEmpty);
      this.showDialog.set(true);
      return false;
    }
    if (!this.isValidExtension(url)) {
      this.dialogConfig.set(DIALOG_MESSAGES.validation.logoFormat);
      this.showDialog.set(true);
      return false;
    }
    return true;
  }

  updateHomeTeamLogo(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const value = input.value.trim();
    const e = this.event();
    if (!e) return;

    if (!this.validateLogo(value)) {
      input.value = DEFAULT_FALLBACK_IMAGE;
      e.homeTeam.logo = DEFAULT_FALLBACK_IMAGE;
      return;
    }
    e.homeTeam.logo = value;
  }

  updateAwayTeamLogo(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const value = input.value.trim();
    const e = this.event();
    if (!e) return;

    if (!this.validateLogo(value)) {
      input.value = DEFAULT_FALLBACK_IMAGE;
      e.awayTeam.logo = DEFAULT_FALLBACK_IMAGE;
      return;
    }
    e.awayTeam.logo = value;
  }

  // 🔹 GUARDADO Y VALIDACIÓN DE CAMPOS
  saveChanges(): void {
    const e = this.event();
    if (!e) return;

    const requiredStrings = [
      e.date,
      e.time,
      e.stadium,
      e.homeTeam.name,
      e.awayTeam.name,
      e.status,
    ];
    const hasEmpty = requiredStrings.some((f) => !`${f ?? ''}`.trim());
    if (hasEmpty) {
      this.dialogConfig.set(DIALOG_MESSAGES.validation.incomplete);
      this.showDialog.set(true);
      return;
    }

    this.dialogConfig.set(DIALOG_MESSAGES.edit.confirm);
    this.showDialog.set(true);
  }

  confirmDelete(): void {
    this.dialogConfig.set(DIALOG_MESSAGES.delete.confirm);
    this.showDialog.set(true);
  }

  onDialogConfirm(): void {
    const type = this.dialogConfig()?.type;
    if (type === DialogType.WARNING) {
      this.dialogConfig.set(DIALOG_MESSAGES.delete.secondConfirm);
      return;
    }
    this.showDialog.set(false);
    this.isEditing.set(false);
  }

  onDialogCancel(): void {
    this.showDialog.set(false);
  }

  // 🔹 CAMPOS ACTUALIZABLES
  updateDate(event: Event): void {
    const e = this.event();
    if (e) e.date = (event.target as HTMLInputElement).value;
  }

  updateTime(event: Event): void {
    const e = this.event();
    if (e) e.time = (event.target as HTMLInputElement).value;
  }

  updateStadium(event: Event): void {
    const input = event.target as HTMLInputElement;
    const name = input.value.trim();
    const e = this.event();
    if (e) {
      e.stadium = name;
      this.initMapForStadium(name);
    }
  }

  updateScoreHome(event: Event): void {
    const e = this.event();
    if (e) e.score.home = Math.max(0, Number((event.target as HTMLInputElement).value) || 0);
  }

  updateScoreAway(event: Event): void {
    const e = this.event();
    if (e) e.score.away = Math.max(0, Number((event.target as HTMLInputElement).value) || 0);
  }

  updateStatus(event: Event): void {
    const e = this.event();
    if (e) e.status = (event.target as HTMLSelectElement).value as SportsEvent['status'];
  }

  updateHomeTeamName(ev: Event): void {
    const e = this.event();
    if (e) e.homeTeam.name = (ev.target as HTMLInputElement).value;
  }

  updateAwayTeamName(ev: Event): void {
    const e = this.event();
    if (e) e.awayTeam.name = (ev.target as HTMLInputElement).value;
  }

  onImgError(ev: Event): void {
    (ev.target as HTMLImageElement).src = DEFAULT_FALLBACK_IMAGE;
  }

  // 🔹 MAPA (con icono personalizado y corrección del 404)
  private findStadiumByName(name: string): StadiumLocation | undefined {
    return this.stadiums.find(
      (s) => s.name.toLowerCase().trim() === name.toLowerCase().trim()
    );
  }

  private initMapForStadium(stadiumName: string): void {
    const stadium = this.findStadiumByName(stadiumName);
    if (!stadium) {
      this.destroyMap();
      return;
    }

    setTimeout(() => {
      const center: L.LatLngExpression = [stadium.lat, stadium.lng];

      if (!this.map) {
        this.map = L.map('map', {
          center,
          zoom: 14,
          zoomControl: false,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(this.map);
      } else {
        this.map.setView(center, 14);
      }

      // 🟢 Icono personalizado desde /public/media/
      const icon = L.icon({
        iconUrl: '/media/marker-icon.png',
        shadowUrl: '/media/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });

      if (this.marker) this.marker.remove();
      this.marker = L.marker(center, { icon }).addTo(this.map).bindPopup(stadium.name);
    }, 0);
  }

  private destroyMap(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
      this.marker = undefined;
    }
  }
}
