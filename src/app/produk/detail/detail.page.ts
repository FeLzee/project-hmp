import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Produk } from '../../services/produk';
import { Keranjang } from '../../services/keranjang';
import { AnimationController } from '@ionic/angular';
import { Dexieservice } from '../../services/dexieservice';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: false,
})
export class DetailPage implements OnInit {

  id = 0;
  produk: any = null;

  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private produkService: Produk,
    private keranjangService: Keranjang,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef,
    private dex: Dexieservice
  ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = Number(params['id']);
      this.loadProductDetail();
    });
  }

  loadProductDetail() {
    this.loading = true;
    this.errorMessage = '';
    this.produk = null;

    this.produkService.getProductDetail(this.id).subscribe({
      next: (data: any) => {
        this.produk = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil detail produk:', error);

        this.dex.getProduk(this.id).then(cache => {
          if (cache) {
            this.produk = cache;
          }
          else {
            this.errorMessage = 'Gagal mengambil detail produk dari server.';
          }

          this.loading = false;
          this.cdr.markForCheck();
        });
      }
    });
  }

  ionViewDidEnter() {
    this.fadeInInfo();
  }

  fadeInInfo() {
    const item = document.getElementById('infoProduk') as HTMLElement;
    if (!item) return;

    const animation = this.animationCtrl.create()
      .addElement(item)
      .duration(500)
      .fromTo('opacity', '0', '1')
      .fromTo('transform', 'translateY(20px)', 'translateY(0)');

    animation.play();
  }

  tambahKeranjang() {
    if (!this.produk || !this.keranjangService.tambahKeranjang(this.produk)) {
      alert('Stok tidak cukup!');
    }
  }
}
