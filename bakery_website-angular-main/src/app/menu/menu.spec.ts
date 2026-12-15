import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Menu } from './menu';
import { MenuService } from '../services/menu.service';

describe('Menu', () => {
  let component: Menu;
  let fixture: ComponentFixture<Menu>;

  beforeEach(async () => {
    TestBed.resetTestingModule();

    await TestBed.configureTestingModule({
      imports: [Menu],
      providers: [
        provideRouter([]),
        {
          provide: MenuService,
          useValue: {
            getMenuItems: () => of([]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Menu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders menu items after loading', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.menu-header h1')?.textContent).toContain('Our menu');
  });
});
