import { createApi } from '@/lib/api-factory';

export const productsApi = createApi('/products');

export const currenciesApi = createApi('/currencies');

export const importsApi = createApi('/imports');

export const defaultCurrencyApi = createApi('/default-currency');

export const attributesApi = createApi('/attributes');

export const attributeValuesApi = createApi('/attribute-values');

export const attributeGroupsApi = createApi('/attribute-groups');

export const languageApi = createApi('/languages');

export const priceListsApi = createApi('/price-lists');

export const checkTokenApi = createApi('/auth/check-token');

export const catalogsApi = createApi('/catalogs');

export const productFamiliesApi = createApi('/families');

export const rolesApi = createApi('/roles');

export const mediasApi = createApi('/media');

export const usersApi = createApi('/users');

export const permissionsApi = createApi('/permissions');

export const brandsApi = createApi('/brands');

export const pricesApi = createApi('/prices');

export const dashboardApi = createApi('/dashboard');

export const merchantsApi = createApi('/merchants');

export const exportsApi = createApi('/exports');
