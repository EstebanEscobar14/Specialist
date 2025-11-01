import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as L from 'leaflet';
import { DialogComponent } from '../../../core/components/dialog/dialog.component';
import { DialogConfig } from '../../../core/components/dialog/dialog.model';
import { DIALOG_MESSAGES } from '../../../core/components/dialog/dialog.constants';
import { LocalEventsService } from '../../../core/services/local-events.service';
import { SportsEvent } from '../event.model';
import { AVAILABLE_STADIUMS, AVAILABLE_TEAMS } from '../../../core/constants/data.constants';
import { DEFAULT_FALLBACK_IMAGE } from '../../../core/components/dialog/dialog.model';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss'],
  imports: [DialogComponent]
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
    private eventsService: LocalEventsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (isNaN(id)) {
      this.router.navigate(['/not-found']);
      return;
    }

    this.eventsService.getEventById(id).subscribe({
      next: res => {
        if (!res) {
          this.router.navigate(['/not-found']);
          return;
        }
        this.event.set(res);
        this.initMap(res.stadium);
      },
      error: () => this.router.navigate(['/not-found'])
    });
  }

  toggleEdit(): void {
    this.isEditing.update(v => !v);
    const e = this.event();
    if (!e?.stadium) return;
    setTimeout(() => this.initMap(e.stadium), 0);
  }

  confirmDelete(): void {
    this.dialogConfig.set(DIALOG_MESSAGES.delete.confirm);
    this.showDialog.set(true);
    
  }

  saveChanges(): void {
    const e = this.event();
    if (!e) return;
    this.dialogConfig.set(DIALOG_MESSAGES.edit.confirm);
    this.showDialog.set(true);
  }

  onDialogConfirm(): void {
    const cfg = this.dialogConfig();
    if (!cfg) return;
    const e = this.event();
    if (!e) return;

    switch (cfg.title) {
      case DIALOG_MESSAGES.edit.confirm.title:
        this.eventsService.updateEvent(e).subscribe(() => {
          this.dialogConfig.set(DIALOG_MESSAGES.edit.success);
          this.showDialog.set(true);
          setTimeout(() => {
            this.showDialog.set(false);
            this.isEditing.set(false);
            this.router.navigate(['/events']);
          }, 2000);
        });
        break;

      case DIALOG_MESSAGES.delete.confirm.title:
        this.eventsService.deleteEvent(e.id).subscribe(() => {
          this.dialogConfig.set(DIALOG_MESSAGES.delete.success);
          this.showDialog.set(true);
          setTimeout(() => {
            this.showDialog.set(false);
            this.router.navigate(['/events']);
          }, 2000);
        });
        break;

      default:
        this.showDialog.set(false);
        break;
    }
  }

  onDialogCancel(): void {
    this.showDialog.set(false);
  }

  onImgError(ev: Event): void {
    (ev.target as HTMLImageElement).src = DEFAULT_FALLBACK_IMAGE;
  }

  updateDate(ev: Event): void {
    const e = this.event();
    if (e) e.date = (ev.target as HTMLInputElement).value;
  }

  updateTime(ev: Event): void {
    const e = this.event();
    if (e) e.time = (ev.target as HTMLInputElement).value;
  }

  updateStadium(ev: Event): void {
    const e = this.event();
    const value = (ev.target as HTMLInputElement).value;
    if (e) {
      e.stadium = value;
      this.initMap(value);
    }
  }

  updateHomeTeamName(ev: Event): void {
    const e = this.event();
    if (e) e.homeTeam.name = (ev.target as HTMLInputElement).value;
  }

  updateAwayTeamName(ev: Event): void {
    const e = this.event();
    if (e) e.awayTeam.name = (ev.target as HTMLInputElement).value;
  }

  updateHomeTeamLogo(ev: Event): void {
    const e = this.event();
    if (e) e.homeTeam.logo = (ev.target as HTMLInputElement).value || DEFAULT_FALLBACK_IMAGE;
  }

  updateAwayTeamLogo(ev: Event): void {
    const e = this.event();
    if (e) e.awayTeam.logo = (ev.target as HTMLInputElement).value || DEFAULT_FALLBACK_IMAGE;
  }

  updateScoreHome(ev: Event): void {
    const e = this.event();
    if (e) e.score.home = Math.max(0, Number((ev.target as HTMLInputElement).value));
  }

  updateScoreAway(ev: Event): void {
    const e = this.event();
    if (e) e.score.away = Math.max(0, Number((ev.target as HTMLInputElement).value));
  }

  updateStatus(ev: Event): void {
    const e = this.event();
    if (e) e.status = (ev.target as HTMLSelectElement).value as any;
  }

  private initMap(stadiumName: string): void {
    const stadium = AVAILABLE_STADIUMS.find(
      s => s.name.toLowerCase().trim() === stadiumName.toLowerCase().trim()
    );
    if (!stadium) return;

    setTimeout(() => {
      const center: L.LatLngExpression = [stadium.lat, stadium.lng];
      if (!this.map) {
        this.map = L.map('map', { center, zoom: 14, zoomControl: false });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(this.map);
      } else {
        this.map.setView(center, 14);
      }
      const icon = L.icon({
        iconUrl: '/media/marker-icon.png',
        shadowUrl: '/media/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41]
      });
      if (this.marker) this.marker.remove();
      this.marker = L.marker(center, { icon }).addTo(this.map).bindPopup(stadium.name);
    }, 0);
  }
}
