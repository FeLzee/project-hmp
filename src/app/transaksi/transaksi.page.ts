import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Transaksi } from '../services/transaksi';
import { Router } from '@angular/router';
import { TransaksiRingkasan } from '../models/transaksi.model';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false
})
export class TransaksiPage implements OnInit {

  daftarTransaksi: TransaksiRingkasan[] = [];
  selectedTransaksi: any = null;

  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    public transaksiService: Transaksi,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.loadData();
  }

  refresh() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.errorMessage = '';

    this.transaksiService.getTransactions().subscribe({
      next: (data: TransaksiRingkasan[]) => {
        this.daftarTransaksi = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil transaksi:', error);
        this.errorMessage = 'Gagal mengambil riwayat transaksi dari server.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  tampilkanDetail(id: number) {
    this.router.navigate(['/transaksi/detail', id]);
  }

  tutupDetail() {
    this.selectedTransaksi = null;
  }
}
