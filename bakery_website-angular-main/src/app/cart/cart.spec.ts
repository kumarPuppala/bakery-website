import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { FormGroup } from '@angular/forms';

import { Cart } from './cart';

describe('Cart', () => {
  let component: Cart;
  let fixture: ComponentFixture<Cart>;
  let form: FormGroup;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cart],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(Cart);
    component = fixture.componentInstance;
    form = (component as unknown as { form: FormGroup }).form;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts with an empty cart and zero total', () => {
    expect(component.cartItems).toEqual([]);
    expect(component.totalPrice).toBe(0);
  });

  it('does not require an address for pickup', () => {
    expect(form.controls['fulfillment'].value).toBe('pickup');
    expect(form.controls['line1'].hasError('required')).toBe(false);
    expect(form.valid).toBe(true);
  });

  it('requires phone and address when delivery is selected', () => {
    form.controls['fulfillment'].setValue('delivery');

    expect(form.controls['contactPhone'].hasError('required')).toBe(true);
    expect(form.controls['line1'].hasError('required')).toBe(true);
    expect(form.controls['city'].hasError('required')).toBe(true);
    expect(form.controls['postalCode'].hasError('required')).toBe(true);
    expect(form.valid).toBe(false);

    form.patchValue({
      contactPhone: '+1 555 010 2030',
      line1: '12 Rose Lane',
      city: 'Portland',
      postalCode: '97205',
    });
    expect(form.valid).toBe(true);
  });

  it('drops delivery requirements when switching back to pickup', () => {
    form.controls['fulfillment'].setValue('delivery');
    form.controls['fulfillment'].setValue('pickup');

    expect(form.controls['postalCode'].hasError('required')).toBe(false);
    expect(form.valid).toBe(true);
  });
});
