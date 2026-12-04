import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { forkJoin, interval } from 'rxjs';
import { Dexieservice } from '../services/dexieservice';

import { Produk } from '../services/produk';
import { Transaksi } from '../services/transaksi';
import {
  TransaksiRingkasan,
  TransaksiDetail
} from '../models/transaksi.model';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {

  totalProduk: number = 0;
  totalTransaksi: number = 0;
  produkTerlaris: string = 'Belum ada transaksi';

  loadingProduk: boolean = false;
  loadingTransaksi: boolean = false;

  errorProduk: string = '';
  errorTransaksi: string = '';

  offlineMode = false;

  constructor(
    private produkservice: Produk,
    private transaksiservice: Transaksi,
    private cdr: ChangeDetectorRef,
    private dex: Dexieservice
  ) { }

  ngOnInit() {
    this.refresh();
    this.startTimer();
  }

  startTimer() {
    interval(5000).subscribe(() => {
      if (this.offlineMode && !this.loadingProduk && !this.loadingTransaksi) {
        this.refresh();
      }
    });
  }

  ionViewWillEnter() {
    this.refresh();
  }

  refresh() {
    this.loadProduk();
    this.loadTransaksi();
  }

  loadProduk() {
    this.loadingProduk = true;
    this.errorProduk = '';

    this.produkservice.getProducts().subscribe({
      next: (data: any) => {
        this.totalProduk = data.length;
        this.offlineMode = false;
        this.loadingProduk = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil produk:', error);

        this.dex.getAllProduk().then(cache => {
          this.totalProduk = cache.length;
          this.offlineMode = true;

          if (cache.length === 0) {
            this.errorProduk = 'Gagal mengambil data produk.';
          }

          this.loadingProduk = false;
          this.cdr.markForCheck();
        });
      }
    });
  }

  loadTransaksi() {
    this.loadingTransaksi = true;
    this.errorTransaksi = '';

    this.transaksiservice.getTransactions().subscribe({
      next: (data: TransaksiRingkasan[]) => {

        const sekarang = new Date();

        const hariIni =
          sekarang.getFullYear() + '-' +
          String(sekarang.getMonth() + 1).padStart(2, '0') + '-' +
          String(sekarang.getDate()).padStart(2, '0');

        this.totalTransaksi = data.filter(trx =>
          trx.tanggal.substring(0, 10) === hariIni
        ).length;

        if (data.length === 0) {
          this.produkTerlaris = 'Belum ada transaksi';
          this.loadingTransaksi = false;
          this.cdr.markForCheck();
          return;
        }

        const requests = data.map(trx =>
          this.transaksiservice.getTransactionDetail(trx.id)
        );

        forkJoin(requests).subscribe({
          next: (details: TransaksiDetail[]) => {

            const hitung: { [nama: string]: number } = {};

            for (const trx of details) {
              for (const item of trx.items) {
                hitung[item.nama] =
                  (hitung[item.nama] || 0) + item.jumlah;
              }
            }

            let terlaris = '';
            let max = 0;

            for (const nama in hitung) {
              if (hitung[nama] > max) {
                max = hitung[nama];
                terlaris = nama;
              }
            }

            this.produkTerlaris = terlaris
              ? terlaris + ' (' + max + ' terjual)'
              : 'Belum ada transaksi';

            this.loadingTransaksi = false;
            this.cdr.markForCheck();
          },

          error: (error) => {
            console.error('Gagal mengambil detail transaksi:', error);
            this.produkTerlaris = 'Tidak dapat dihitung';
            this.errorTransaksi =
              'Gagal mengambil detail transaksi untuk statistik.';
            this.loadingTransaksi = false;
            this.cdr.markForCheck();
          }
        });
      },

      error: (error) => {
        console.error('Gagal mengambil transaksi:', error);
        this.errorTransaksi = 'Gagal mengambil data transaksi.';
        this.loadingTransaksi = false;
        this.cdr.markForCheck();
      }
    });
  }

  jumlahProdukDashboard() {
    return this.totalProduk;
  }

  jumlahTransaksiDashboard() {
    return this.totalTransaksi;
  }

  produkTerlarisDashboard() {
    return this.produkTerlaris;
  }
}
