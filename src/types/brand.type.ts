import { TMedia } from "./media.type";

export type TBrand = {
  id?: number;
  name?: string;
  status?: string;
  images?: TMedia[];
};
