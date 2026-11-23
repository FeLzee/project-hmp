import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Keranjang } from '../services/keranjang';
import { Transaksi } from '../services/transaksi';
import { Router } from '@angular/router';
import { Produk } from '../services/produk';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false
})
export class KeranjangPage implements OnInit {

  itemsKeranjang: any[] = [];

  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    public keranjangService: Keranjang,
    public transaksiService: Transaksi,
    private produkService: Produk,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loadKeranjang();
  }

  ionViewWillEnter() {
    this.loadKeranjang();
  }

  refresh() {
    this.loadKeranjang();
  }

  loadKeranjang() {
    this.itemsKeranjang = this.keranjangService.items;
  }

  hitungTotal(): number {
    let total = 0;

    for (let item of this.itemsKeranjang) {
      total += item.hargaJual;
    }

    return total;
  }

  hapusItem(i: number) {
    if (this.loading) return;

    this.keranjangService.hapusItem(i);
    this.loadKeranjang();
  }

  konfirmasiTransaksi() {

    if (this.loading) {
      return;
    }

    if (this.itemsKeranjang.length === 0) {
      alert('Keranjang masih kosong!');
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.transaksiService.saveTransaction(this.itemsKeranjang)
      .subscribe({

        next: (response: any) => {

          if (response.result === 'success') {

            this.keranjangService.items = [];
            this.itemsKeranjang = [];

            this.loading = false;
            this.cdr.markForCheck();

            alert('Transaksi berhasil disimpan ke database!');
            this.router.navigate(['/transaksi']);

          } else {

            this.loading = false;
            this.errorMessage =
              response.message || 'Transaksi gagal disimpan.';

            this.cdr.markForCheck();
          }
        },

        error: (error) => {

          console.error('Gagal menyimpan transaksi:', error);

          this.loading = false;
          this.errorMessage =
            'Gagal menyimpan transaksi. Periksa koneksi dan coba lagi.';

          this.cdr.markForCheck();
        }
      });
  }
}
