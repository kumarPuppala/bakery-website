import { Component, computed, HostListener, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MenuService, MenuItem } from '../services/menu.service';
import { CartService } from '../services/cart.service';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

const FALLBACK_MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: 'Chocolate Chip Cookies',
    description: 'Classic chocolate chip cookies with gooey centers.',
    price: 2.5,
    category: 'Sweets',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&h=400&fit=crop',
  },
  {
    id: 2,
    name: 'Blueberry Muffins',
    description: 'Fluffy muffins bursting with fresh blueberries.',
    price: 3.5,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?w=600&h=400&fit=crop',
  },
  {
    id: 3,
    name: 'Buttermilk Biscuits',
    description: 'Thin, soft biscuits with sweet or savory fillings.',
    price: 6,
    category: 'Breads',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&h=400&fit=crop',
  },
  {
    id: 4,
    name: 'Cinnamon Rolls',
    description: 'Soft, gooey cinnamon rolls with cream cheese frosting.',
    price: 4,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600&h=400&fit=crop',
  },
  {
    id: 5,
    name: 'Fudge Brownies',
    description: 'Rich, chocolatey brownies with walnuts.',
    price: 3.5,
    category: 'Sweets',
    image: 'https://images.unsplash.com/photo-1607478900766-efe13248b125?w=600&h=400&fit=crop',
  },
  {
    id: 6,
    name: 'Danish Pastries',
    description: 'Flaky danish pastries with fruit or cheese fillings.',
    price: 4.5,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600&h=400&fit=crop',
  },
  {
    id: 7,
    name: 'Apple Pie',
    description: 'Classic apple pie with cinnamon and lattice crust.',
    price: 18,
    category: 'Cakes & Pies',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&h=400&fit=crop',
  },
  {
    id: 8,
    name: 'Glazed Donuts',
    description: 'Fresh donuts with various glazes and toppings.',
    price: 2.5,
    category: 'Sweets',
    image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&h=400&fit=crop',
  },
];

@Component({
  selector: 'app-menu',
  imports: [CommonModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu implements OnInit, OnDestroy {
  protected readonly menuItems = signal<MenuItem[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly toastMessage = signal<string | null>(null);
  protected readonly selectedItem = signal<MenuItem | null>(null);

  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal('All');
  protected readonly sortBy = signal<SortOption>('featured');

  private readonly fallbackMenuItems = FALLBACK_MENU_ITEMS;
  private toastTimeoutId: ReturnType<typeof setTimeout> | null = null;

  protected readonly fallbackImage =
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=400&fit=crop';

  protected readonly categories = computed(() => {
    const values = this.menuItems().map((item) => item.category || 'Other');
    return ['All', ...Array.from(new Set(values))];
  });

  protected readonly visibleItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();

    let items = this.menuItems().filter((item) => {
      const itemCategory = item.category || 'Other';
      const matchesCategory = category === 'All' || itemCategory === category;
      const matchesTerm =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term);
      return matchesCategory && matchesTerm;
    });

    switch (this.sortBy()) {
      case 'price-asc':
        items = [...items].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        items = [...items].sort((a, b) => b.price - a.price);
        break;
      case 'name':
        items = [...items].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return items;
  });

  constructor(
    private menuService: MenuService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMenuFromAPI();
  }

  ngOnDestroy(): void {
    this.clearToastTimeout();
  }

  @HostListener('document:keydown.escape')
  protected closeDetails(): void {
    this.selectedItem.set(null);
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected onSort(event: Event): void {
    this.sortBy.set((event.target as HTMLSelectElement).value as SortOption);
  }

  protected selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('All');
    this.sortBy.set('featured');
  }

  protected openDetails(item: MenuItem): void {
    this.selectedItem.set(item);
  }

  protected buyNow(item: MenuItem): void {
    this.cartService.addToCart(item);
    this.selectedItem.set(null);
    this.router.navigate(['/cart']);
  }

  protected addToCart(item: MenuItem): void {
    this.cartService.addToCart(item);
    this.selectedItem.set(null);
    this.showToast(`${item.name} added to your cart.`);
  }

  protected dismissToast(): void {
    this.toastMessage.set(null);
    this.clearToastTimeout();
  }

  private loadMenuFromAPI(): void {
    this.loading.set(true);

    this.menuService.getMenuItems().subscribe({
      next: (data) => {
        this.menuItems.set(Array.isArray(data) && data.length > 0 ? data : this.fallbackMenuItems);
        this.error.set(null);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('We could not reach the bakery right now — showing our sample menu.');
        this.menuItems.set(this.fallbackMenuItems);
        this.loading.set(false);
      },
    });
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    this.clearToastTimeout();
    this.toastTimeoutId = setTimeout(() => {
      this.toastMessage.set(null);
      this.toastTimeoutId = null;
    }, 3000);
  }

  private clearToastTimeout(): void {
    if (this.toastTimeoutId !== null) {
      clearTimeout(this.toastTimeoutId);
      this.toastTimeoutId = null;
    }
  }
}
