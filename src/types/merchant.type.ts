export type TMerchant = {
  address: string;
  authorizedPerson: { firstName: string; lastName: string };
  email: string;
  id?: number;
  merchantType: 'supplier' | 'producer';
  phoneNumber: string;
  products: null;
  taxNumber: string;
  phoneCode?: string;
  status: 'active' | 'suspended';
  name?: string;
};
