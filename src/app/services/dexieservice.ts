import { Service } from '@angular/core';
import Dexie from 'dexie';

export interface ProdukItem {
  id: number;
  nama: string;
  kategori: string;
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  gambar: string;
}

@Service()
export class Dexieservice extends Dexie {
  produkStore: Dexie.Table<ProdukItem, number>;

  constructor() {
    super('SimobileDatabase');
    this.version(1).stores({
      produkStore: 'id, nama',
    });

    this.produkStore = this.table('produkStore');
  }

  async simpanProduk(products: ProdukItem[]): Promise<void> {
    await this.produkStore.clear();

    for (const p of products) {
      await this.produkStore.add(p);
    }
  }

  async getAllProduk(): Promise<ProdukItem[]> {
    return this.produkStore.toArray();
  }

  async getProduk(id: number): Promise<ProdukItem | undefined> {
    return this.produkStore.get(id);
  }
}