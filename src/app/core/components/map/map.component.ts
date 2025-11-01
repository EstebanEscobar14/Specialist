import { Component, Input, OnChanges, SimpleChanges, ElementRef, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-map',
  standalone: true,
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements AfterViewInit, OnChanges {
  @Input() lat!: number;
  @Input() lng!: number;
  @Input() label = '';

  private map?: L.Map;
  private marker?: L.Marker;

  ngAfterViewInit(): void {
    if (this.lat && this.lng) this.initMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['lat'] && this.map) {
      this.map.setView([this.lat, this.lng], 14);
      if (this.marker) this.marker.remove();
      const icon = L.icon({
        iconUrl: '/media/marker-icon.png',
        shadowUrl: '/media/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });
      this.marker = L.marker([this.lat, this.lng], { icon }).addTo(this.map);
    }
  }

  private initMap(): void {
    this.map = L.map('map').setView([this.lat, this.lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);
  }
}
