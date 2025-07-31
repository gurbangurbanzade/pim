import { PlaceType } from './enums/common';

export type TLanguageSetting = {
  id?: string;
  status: boolean;
  code: string;
  flag: string;
  isDefault: boolean;
  name: string;
  place: PlaceType;
};
