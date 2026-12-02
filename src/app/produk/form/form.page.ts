import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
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

  // buat pilihan sumber gambar sama hasil foto kamera
  imageType: 'URL' | 'Camera' = 'URL';
  base64Image = '';
  previewFoto = '';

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

        // Sinkronkan preview gambar saat mode edit
        this.previewFoto = p.gambar || '';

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

  // buat kalo radio URL / Kamera diubah
  onImageTypeChange() {
    this.errorMessage = '';
    if (this.imageType === 'URL') {
      this.previewFoto = this.formProduk.value.gambar || '';
    } else {
      this.previewFoto = this.base64Image || '';
    }
    this.cdr.markForCheck();
  }

  // ambil foto langsung dari kamera + menangani klo izin ditolak
  async captureImage() {
    this.errorMessage = '';

    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera
      });

      if (!image.base64String) {
        this.errorMessage = 'Foto tidak berhasil diambil dari kamera.';
        this.cdr.markForCheck();
        return;
      }

      const dataUrl = 'data:image/png;base64,' + image.base64String;
      this.base64Image = dataUrl;
      this.previewFoto = dataUrl;
      this.cdr.markForCheck();
    } catch (err: any) {
      const msg = String(err?.message || err || '').toLowerCase();
      if (msg.includes('denied') || msg.includes('permission') || msg.includes('izin')) {
        this.errorMessage = 'Izin akses kamera ditolak. Aktifkan izin kamera pada pengaturan perangkat atau browser untuk memotret produk.';
      } else if (msg.includes('cancel') || msg.includes('user cancelled')) {
        this.errorMessage = 'Pengambilan foto dibatalkan.';
      } else {
        this.errorMessage = 'Gagal mengakses kamera perangkat: ' + (err?.message || 'Terjadi kesalahan.');
      }
      this.cdr.markForCheck();
    }
  }

  simpan() {
    this.formProduk.markAllAsTouched();

    if (this.formProduk.invalid) {
      return;
    }

    const namaProduk = (this.formProduk.value.nama || '').trim();

    // kalo pakai kamera saat tambah produk baru, harus sudah foto
    if (this.imageType === 'Camera' && !this.base64Image && this.id === -1) {
      this.errorMessage = 'Silakan ambil foto produk terlebih dahulu menggunakan kamera atau pilih opsi URL.';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    // kalo pakai kamera dan ada foto baru, upload ke server dulu baru simpan URLnya ke formProduk.gambar
    if (this.imageType === 'Camera' && this.base64Image) {
      this.produkService.uploadImage(namaProduk, this.base64Image).subscribe({
        next: (res: any) => {
          if (res?.result === 'success' && res?.url) {
            this.formProduk.patchValue({ gambar: res.url });
            this.previewFoto = res.url;
            this.kirimDataProduk();
          } else {
            this.errorMessage = res?.message || 'Gagal mengupload foto produk ke server.';
            this.loading = false;
            this.cdr.markForCheck();
          }
        },
        error: (err: any) => {
          console.error('Gagal upload foto produk', err);
          this.errorMessage = 'Gagal mengupload foto ke server. Periksa koneksi internet Anda.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
    } else {
      this.kirimDataProduk();
    }
  }

  // Helper kirim data ke tambahProduk / editProduk
  private kirimDataProduk() {
    const data = {
      nama: this.formProduk.value.nama,
      kategori: this.formProduk.value.kategori,
      hargaBeli: this.formProduk.value.hargaBeli,
      hargaJual: this.formProduk.value.hargaJual,
      stok: this.formProduk.value.stok,
      gambar: this.formProduk.value.gambar
    };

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