export interface ILocation {
  id: number;
  name: string;
  description: string | null;
  isStore: boolean;
  countryId: number | undefined;
  country: string;
  cityId: number;
  city: string;
  districtId: number;
  district: string;
  neighborhoodId: number;
  neighborhood: string;
  line: string;
  zipCode: string;
  latitude: number | null;
  longitude: number | null;
  priority: number;
  contacts: any[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
export interface IContact {
  id: number;
  location_id: number;
  name: string;
  phone: string;
  email: string;
  primary: boolean;
  position: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}
