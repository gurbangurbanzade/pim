'use server';

import { wrapResponse } from '@/helper/api-helper';

import { PlaceType } from '@/types/enums/common';
import { languageApi } from '@/services/api';

export async function languageAction(place: PlaceType) {
  try {
    const resp = await languageApi.list({ place: place });

    if (resp.code === 200) {
      return wrapResponse(resp);
    }
  } catch (error: any) {
    return wrapResponse({ error }, true);
  }
}
