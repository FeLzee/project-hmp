import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import * as L from 'leaflet';

export interface DataCabang {
  id: number;
  nama: string;
  alamat: string;
  jamOperasional: string;
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage implements OnInit, OnDestroy {

  private map: L.Map | undefined;
  loading = true;
  errorMessage = '';
  selectedCabang: DataCabang | null = null;

  // minimal 2 lokasi cabang toko (bebas kalo mau ubah lokasinya)
  cabangList: DataCabang[] = [
    {
      id: 1,
      nama: 'Toko Makmur Jaya - Pusat',
      alamat: 'Jl. Raya Kalirungkut No. 45, Surabaya',
      jamOperasional: 'Senin - Minggu: 07.00 - 21.00 WIB',
      lat: -7.3264,
      lng: 112.7832
    },
    {
      id: 2,
      nama: 'Toko Makmur Jaya - Cabang Selatan',
      alamat: 'Jl. Jemursari No. 112, Surabaya',
      jamOperasional: 'Senin - Sabtu: 08.00 - 20.30 WIB',
      lat: -7.3118,
      lng: 112.7426
    },
    {
      id: 3,
      nama: 'Toko Makmur Jaya - Cabang Barat',
      alamat: 'Jl. Mayjen Sungkono No. 88, Surabaya',
      jamOperasional: 'Senin - Minggu: 07.30 - 21.00 WIB',
      lat: -7.2912,
      lng: 112.7165
    }
  ];

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ionViewDidEnter() {
    if (this.map) {
      setTimeout(() => {
        this.map?.invalidateSize();
      }, 150);
    }
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }

  private initMap() {
    try {
      const mapEl = document.getElementById('map');
      if (!mapEl) {
        this.errorMessage = 'Container peta (#map) tidak ditemukan.';
        this.loading = false;
        this.cdr.markForCheck();
        return;
      }

      if (this.map) {
        this.map.remove();
      }

      const cabangAwal = this.cabangList[0];
      this.map = L.map('map').setView([cabangAwal.lat, cabangAwal.lng], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors'
      }).addTo(this.map);

      const markerIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      const bounds: L.LatLngExpression[] = [];

      this.cabangList.forEach((cabang) => {
        const marker = L.marker([cabang.lat, cabang.lng], { icon: markerIcon }).addTo(this.map!);

        const popupContent = `
          <div>
            <strong>${cabang.nama}</strong><br/>
            <span>${cabang.alamat}</span><br/>
            <small>Jam Operasional: ${cabang.jamOperasional}</small>
          </div>
        `;

        marker.bindPopup(popupContent);
        marker.on('click', () => {
          this.pilihCabang(cabang, false);
        });

        bounds.push([cabang.lat, cabang.lng]);
      });

      if (bounds.length > 1) {
        this.map.fitBounds(L.latLngBounds(bounds), { padding: [30, 30] });
      }

      this.selectedCabang = cabangAwal;
      this.loading = false;
      this.cdr.markForCheck();

      setTimeout(() => {
        this.map?.invalidateSize();
      }, 200);
    } catch (err: any) {
      console.error('Gagal memuat peta Leaflet:', err);
      this.errorMessage = 'Gagal memuat peta cabang. Periksa koneksi internet dan coba muat ulang halaman.';
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  pilihCabang(cabang: DataCabang, fokusKePeta = true) {
    this.selectedCabang = cabang;
    if (fokusKePeta && this.map) {
      this.map.setView([cabang.lat, cabang.lng], 15, { animate: true });
    }
    this.cdr.markForCheck();
  }
}