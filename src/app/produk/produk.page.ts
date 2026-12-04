import { Component, OnInit, ChangeDetectorRef} from '@angular/core';
import { Produk } from '../services/produk';
import { interval } from 'rxjs';
import { Dexieservice } from '../services/dexieservice';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit {

  keyword: string = '';
  defaultImage: string = 'assets/default.png';

  products: any[] = [];
  loading = false;
  errorMessage = '';

  offlineMode = false;

  constructor(private produkservice: Produk, private cdr: ChangeDetectorRef, private dex: Dexieservice) { }

  ngOnInit() {
    this.startTimer();
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  startTimer() {
    interval(5000).subscribe(() => {
      if (this.offlineMode && !this.loading) {
        this.loadProducts();
      }
    });
  }

  refresh() {
    this.keyword = '';
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produkservice.getProducts().subscribe({
      next: (data: any) => {
        this.products = Array.isArray(data) ? data : (data.products || []);
        this.offlineMode = false;
        this.loading = false;
        this.cdr.markForCheck();

        this.dex.simpanProduk(this.products).catch(error => {
          console.error('Gagal menyimpan cache', error);
        });
      },

      error: (err) => {
        console.error('Gagal memuat produk', err);
        this.dex.getAllProduk().then(cache => {
          this.products = cache;
          this.offlineMode = true;

          if (cache.length === 0) {
            this.errorMessage = 'Gagal memuat produk dari server. Periksa koneksi lalu coba Refresh.';
          }

          this.loading = false;
          this.cdr.markForCheck();
        });
      }
    });
  }

  cariProduk() {
    const keyword = this.keyword.toLowerCase();
    return this.products.filter(p =>(p.nama || '').toLowerCase().includes(keyword));
  }

  hapusProduk(id: number) {
    if (!confirm('Yakin ingin menghapus produk ini?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.produkservice.hapusProduk(id).subscribe({

      next: (response: any) => {

        if (response?.result === 'success') {
          alert('Produk berhasil dihapus.');
          this.loadProducts();
        }
        else {
          this.loading = false;
          this.errorMessage = response?.message || 'Server tidak berhasil menghapus produk.';
          this.cdr.markForCheck();
        }
      },

      error: (err) => {
        console.error('Gagal menghapus produk', err);
        this.loading = false;
        this.errorMessage = 'Gagal menghapus produk dari server. Coba lagi.';
        this.cdr.markForCheck();
      }
    });
  }
}
