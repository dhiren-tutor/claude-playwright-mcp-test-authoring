// Public demo credentials published on https://www.saucedemo.com
export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
} as const;

export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
} as const;

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const checkoutInfo: CheckoutInfo = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '560001',
};
