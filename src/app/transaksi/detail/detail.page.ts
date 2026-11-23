import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Transaksi } from '../../services/transaksi';
import { TransaksiDetail } from '../../models/transaksi.model';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: false
})
export class DetailPage implements OnInit {

  transaksiDetail: TransaksiDetail | null = null;

  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    public transaksiService: Transaksi,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = Number(params['id']);

      if (!Number.isInteger(id) || id <= 0) {
        this.transaksiDetail = null;
        this.loading = false;
        this.errorMessage = 'ID transaksi tidak valid.';
        return;
      }

      this.loadTransactionDetail(id);
    });
  }

  loadTransactionDetail(id: number) {
    this.loading = true;
    this.errorMessage = '';
    this.transaksiDetail = null;

    this.transaksiService.getTransactionDetail(id).subscribe({
      next: (data: TransaksiDetail) => {
        this.transaksiDetail = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil detail transaksi:', error);
        this.errorMessage = 'Gagal mengambil detail transaksi dari server.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
