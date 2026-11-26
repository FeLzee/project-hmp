import { Service } from '@angular/core';

@Service()
export class Keranjang {
  private storageKey = 'simobile-keranjang';
  items: any[] = [];

  constructor() {
    this.loadStorage();
  }

  loadStorage() {
    const data = localStorage.getItem(this.storageKey);

    if (data) {
      try {
        this.items = JSON.parse(data);
      }
      catch {
        this.items = [];
      }
    }
    else {
      this.items = [];
    }
  }

  saveStorage() {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.items)
    );
  }

  tambahKeranjang(produk: any) {
    let jumlah = 0;

    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].id == produk.id) {
        jumlah++;
      }
    }

    if (jumlah >= produk.stok) {
      return false;
    }

    this.items.push({ ...produk });
    this.saveStorage();
    return true;
  }

  hapusItem(i: number) {
    this.items.splice(i, 1);
    this.saveStorage();
  }

  kosongkan() {
    this.items = [];
    this.saveStorage();
  }
}
