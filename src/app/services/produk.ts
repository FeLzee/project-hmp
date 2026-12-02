import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Service()
export class Produk {
  private readonly http = inject(HttpClient);

  private apiUrl = 'https://ubaya.fun/hybrid/160423201/products.php';

  getProducts(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getProductDetail(id: number): Observable<any> {
    return this.http.get(
      'https://ubaya.fun/hybrid/160423201/product_detail.php?id=' + id
    );
  }

  tambahProduk(produk: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('nama', produk.nama);
    body.set('kategori', produk.kategori);
    body.set('hargaBeli', produk.hargaBeli.toString());
    body.set('hargaJual', produk.hargaJual.toString());
    body.set('stok', produk.stok.toString());
    body.set('gambar', produk.gambar);

    return this.http.post(
      'https://ubaya.fun/hybrid/160423201/new_product.php',
      body.toString(),
      { headers }
    );
  }

  editProduk(id: number, produk: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('id', id.toString());
    body.set('nama', produk.nama);
    body.set('kategori', produk.kategori);
    body.set('hargaBeli', produk.hargaBeli.toString());
    body.set('hargaJual', produk.hargaJual.toString());
    body.set('stok', produk.stok.toString());
    body.set('gambar', produk.gambar);

    return this.http.post(
      'https://ubaya.fun/hybrid/160423201/update_product.php',
      body.toString(),
      { headers }
    );
  }

  hapusProduk(id: number): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('id', id.toString());

    return this.http.post(
      'https://ubaya.fun/hybrid/160423201/delete_product.php',
      body.toString(),
      { headers }
    );
  }

  uploadImage(nama: string, base64: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded'
    });

    const body = new URLSearchParams();
    body.set('name', nama);
    body.set('base64', base64);

    return this.http.post(
      'https://ubaya.fun/hybrid/160423201/upload_image.php',
      body.toString(),
      { headers }
    );
  }
}
