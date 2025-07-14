export type TMerchant = {
  address: string;
  authorizedPerson: { firstName: string; lastName: string };
  email: string;
  id?: number;
  merchantType: string;
  phoneNumber: string;
  products: null;
  taxNumber: string;
  phoneCode?: string;
  status: 'active' | 'inactive';
};
