import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
    TransaksiRingkasan,
    TransaksiDetail
} from '../models/transaksi.model';

@Service()
export class Transaksi {

    private readonly http = inject(HttpClient);
    transactions: any[] = [];

    getTransactions(): Observable<TransaksiRingkasan[]> {
        return this.http.get<TransaksiRingkasan[]>(
            'https://ubaya.fun/hybrid/160423201/transactions.php'
        );
    }

    getTransactionDetail(id: number): Observable<TransaksiDetail> {
        return this.http.get<TransaksiDetail>(
            'https://ubaya.fun/hybrid/160423201/transaction_detail.php?id=' + id
        );
    }

    tambahTransaksi(transaksi: any) {
        this.transactions.push(transaksi);
    }

    jumlahTransaksi() {
        return this.transactions.length;
    }

    produkTerlaris(): string {
        if (this.transactions.length == 0) {
            return 'Belum ada transaksi';
        }

        const hitung: any = {};

        for (const t of this.transactions) {
            for (const item of t.items) {
                hitung[item.nama] = (hitung[item.nama] || 0) + 1;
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

        return terlaris + ' (' + max + ' terjual)';
    }

    saveTransaction(items: any[]): Observable<any> {

        const dataItems = items.map(item => ({
            id: item.id,
            jumlah: 1
        }));

        const body = new HttpParams()
            .set('pelanggan_nama', 'Pelanggan Umum')
            .set('items', JSON.stringify(dataItems));

        return this.http.post<any>(
            'https://ubaya.fun/hybrid/160423201/save_transaction.php',
            body
        );
    }

}
