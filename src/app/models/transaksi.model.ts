export interface Pelanggan {
  nama: string;
}

export interface TransaksiItem {
  product_id: number;
  nama: string;
  kategori: string;
  hargaJual: number;
  jumlah: number;
  subtotal: number;
}

export interface TransaksiDetail {
  id: number;
  tanggal: string;
  total: number;
  pelanggan: Pelanggan;
  items: TransaksiItem[];
}

export interface TransaksiRingkasan {
  id: number;
  tanggal: string;
  total: number;
  pelanggan_nama: string;
}
