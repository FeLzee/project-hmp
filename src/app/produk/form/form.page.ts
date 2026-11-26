import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Produk } from '../../services/produk';

@Component({
  selector: 'app-form',
  templateUrl: './form.page.html',
  styleUrls: ['./form.page.scss'],
  standalone: false,
})
export class FormPage implements OnInit {

  id = -1; //klo 0,1,2 dst buat ngedit produk yg udh ada sesuai index masing-masing
  loading = false;
  errorMessage = '';

  // INI REACTIVE FORM
  formProduk = new FormGroup({
    nama: new FormControl('', Validators.required),
    kategori: new FormControl(''),
    hargaBeli: new FormControl(0, [Validators.required, Validators.min(1)]),
    hargaJual: new FormControl(0, [Validators.required, Validators.min(1)]),
    stok: new FormControl(0, [Validators.required, Validators.min(0)]),
    gambar: new FormControl('')
  });

  constructor(private route: ActivatedRoute, private produkService: Produk,
    private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id'] != undefined) {
        this.id = Number(params['id']);
        this.loadProductForEdit();
      }
    });
  }

  loadProductForEdit() {
    this.loading = true;
    this.errorMessage = '';

    this.produkService.getProductDetail(this.id).subscribe({
      next: (produk: any) => {
        const p = produk?.product || produk;

        this.formProduk.patchValue({
          nama: p.nama,
          kategori: p.kategori,
          hargaBeli: p.hargaBeli,
          hargaJual: p.hargaJual,
          stok: p.stok,
          gambar: p.gambar
        });

        this.loading = false;
        this.cdr.markForCheck();
      },

      error: (err) => {
        console.error('Gagal memuat data edit produk', err);
        this.errorMessage = 'Gagal memuat data produk untuk diedit. Periksa koneksi.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }


  simpan() {
    this.formProduk.markAllAsTouched();

    if (this.formProduk.invalid) {
      return;
    }

    const data = {
      nama: this.formProduk.value.nama,
      kategori: this.formProduk.value.kategori,
      hargaBeli: this.formProduk.value.hargaBeli,
      hargaJual: this.formProduk.value.hargaJual,
      stok: this.formProduk.value.stok,
      gambar: this.formProduk.value.gambar
    };

    this.loading = true;
    this.errorMessage = '';

    let request: any;

    if (this.id == -1) {
      request = this.produkService.tambahProduk(data);
    }
    else {
      request = this.produkService.editProduk(this.id, data);
    }

    request.subscribe({
      next: (response: any) => {
        if (response?.result === 'success') {
          alert(this.id === -1 ? 'Produk berhasil ditambahkan.' : 'Produk berhasil diperbarui.');
          this.router.navigate(['/produk']);
        }
        else {
          this.errorMessage = response?.message || 'Server tidak berhasil menyimpan produk.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      },

      error: (err: any) => {
        console.error('Gagal menyimpan produk', err);
        this.errorMessage = 'Gagal menyimpan produk ke server. Periksa koneksi dan coba lagi.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
