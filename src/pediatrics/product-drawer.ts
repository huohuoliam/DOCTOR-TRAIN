import type { MockProduct } from './mock/products';

export type ProductCategory = MockProduct['category'];

export type ProductAction = 'add' | 'remove';

export interface ProductFavoriteEvent {
  productId: string;
  productName: string;
  category: ProductCategory;
  spec: string;
  brief: string;
  action: ProductAction;
}

export type ProductFavoriteHandler = (
  product: MockProduct,
  action: ProductAction,
) => void;

type FilterKey = ProductCategory | 'all' | 'favorite';

const CATEGORY_LABEL: Record<ProductCategory, string> = {
  medicine: '药品',
  supplement: '保健品',
  baby_care: '母婴护理',
};

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'medicine', label: '药品' },
  { key: 'supplement', label: '保健品' },
  { key: 'baby_care', label: '母婴护理' },
  { key: 'favorite', label: '已收藏' },
];

export interface ProductDrawerOptions {
  products: MockProduct[];
  favorites: MockProduct[];
  onFavoriteChange: ProductFavoriteHandler;
}

export class ProductDrawer {
  private root: HTMLElement | null = null;

  private products: MockProduct[] = [];

  private favorites: MockProduct[] = [];

  private favoriteIds = new Set<string>();

  private query = '';

  private filter: FilterKey = 'all';

  private onFavoriteChange: ProductFavoriteHandler = () => {};

  private handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.close();
  };

  open(options: ProductDrawerOptions): void {
    this.products = options.products;
    this.favorites = options.favorites;
    this.favoriteIds = new Set(options.favorites.map((p) => p.id));
    this.onFavoriteChange = options.onFavoriteChange;
    this.query = '';
    this.filter = 'all';
    this.mount();
    document.addEventListener('keydown', this.handleKeydown);
    requestAnimationFrame(() => {
      this.root?.classList.add('is-open');
      const input = this.root?.querySelector<HTMLInputElement>(
        '.product-drawer-search-input',
      );
      input?.focus();
    });
  }

  close(): void {
    if (!this.root) return;
    this.root.classList.remove('is-open');
    document.removeEventListener('keydown', this.handleKeydown);
    const drawer = this.root.querySelector<HTMLElement>('.product-drawer');
    const onEnd = () => {
      this.root?.remove();
      this.root = null;
    };
    if (drawer) {
      drawer.addEventListener('transitionend', onEnd, { once: true });
      setTimeout(onEnd, 300);
    } else {
      onEnd();
    }
  }

  private mount(): void {
    const root = document.createElement('div');
    root.className = 'product-drawer-root';
    root.innerHTML = `
      <div class="product-drawer-mask"></div>
      <aside class="product-drawer" role="dialog" aria-label="商品咨询">
        <header class="product-drawer-header">
          <div class="product-drawer-title-wrap">
            <div class="product-drawer-title">商品咨询</div>
            <div class="product-drawer-sub">儿科常用药品 · 保健品 · 母婴护理</div>
          </div>
          <button type="button" class="product-drawer-close" aria-label="关闭">×</button>
        </header>
        <div class="product-drawer-search">
          <input
            type="text"
            class="product-drawer-search-input"
            placeholder="搜索药品 / 保健品 / 母婴护理用品"
            autocomplete="off"
          />
        </div>
        <div class="product-drawer-filters"></div>
        <div class="product-drawer-list"></div>
      </aside>
    `;
    document.body.appendChild(root);
    this.root = root;

    root
      .querySelector('.product-drawer-mask')
      ?.addEventListener('click', () => this.close());
    root
      .querySelector('.product-drawer-close')
      ?.addEventListener('click', () => this.close());
    root
      .querySelector<HTMLInputElement>('.product-drawer-search-input')
      ?.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        this.query = target.value.trim();
        this.renderList();
      });
    this.renderFilters();
    this.renderList();
  }

  private renderFilters(): void {
    const wrap = this.root?.querySelector<HTMLElement>('.product-drawer-filters');
    if (!wrap) return;
    wrap.innerHTML = '';
    FILTER_TABS.forEach((tab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'product-filter-chip';
      if (tab.key === this.filter) btn.classList.add('is-active');
      btn.textContent = tab.label;
      btn.addEventListener('click', () => {
        this.filter = tab.key;
        this.renderFilters();
        this.renderList();
      });
      wrap.appendChild(btn);
    });
  }

  private renderList(): void {
    const listEl = this.root?.querySelector<HTMLElement>('.product-drawer-list');
    if (!listEl) return;
    const filtered = this.applyFilter();
    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="product-empty">
          <div class="product-empty-icon">🔍</div>
          <div class="product-empty-text">未找到相关商品</div>
        </div>
      `;
      return;
    }
    listEl.innerHTML = '';
    filtered.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'product-card';
      const isFav = this.favoriteIds.has(p.id);
      const categoryLabel = CATEGORY_LABEL[p.category];
      card.innerHTML = `
        <div class="product-card-main">
          <div class="product-card-head">
            <span class="product-card-name">${p.name}</span>
            <span class="product-card-cat">${categoryLabel}</span>
          </div>
          <div class="product-card-spec">${p.spec}</div>
          <div class="product-card-brief">${p.brief}</div>
        </div>
        <button type="button" class="product-fav-btn ${isFav ? 'is-fav' : ''}" aria-label="${isFav ? '取消收藏' : '收藏'}">
          <span class="product-fav-star">${isFav ? '★' : '☆'}</span>
          <span class="product-fav-text">${isFav ? '已收藏' : '收藏'}</span>
        </button>
      `;
      card
        .querySelector<HTMLButtonElement>('.product-fav-btn')
        ?.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleFavorite(p);
        });
      listEl.appendChild(card);
    });
  }

  private applyFilter(): MockProduct[] {
    let list = this.products;
    if (this.filter === 'favorite') {
      list = list.filter((p) => this.favoriteIds.has(p.id));
    } else if (this.filter !== 'all') {
      list = list.filter((p) => p.category === this.filter);
    }
    if (this.query) {
      const q = this.query.toLowerCase();
      list = list.filter((p) => {
        const hay = [
          p.name,
          p.spec,
          p.brief,
          p.indication ?? '',
          CATEGORY_LABEL[p.category],
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }

  private toggleFavorite(p: MockProduct): void {
    const wasFav = this.favoriteIds.has(p.id);
    if (wasFav) {
      this.favoriteIds.delete(p.id);
      this.favorites = this.favorites.filter((x) => x.id !== p.id);
      this.onFavoriteChange(p, 'remove');
    } else {
      this.favoriteIds.add(p.id);
      this.favorites = [...this.favorites, p];
      this.onFavoriteChange(p, 'add');
    }
    this.renderList();
  }
}
