const formatUrl = (
  baseUrl: string,
  url: string,
  params?: Record<string, string | number | boolean | undefined>
): string => {
  if (!url) return baseUrl.replace(/\/$/, '');

  const [pathPart, existingQuery] = url.split('?');

  const pathParams = Object.entries(params || {}).reduce(
    (acc, [key, value]) => {
      if (pathPart.includes(`:${key}`)) {
        acc[key] = value !== undefined ? encodeURIComponent(String(value)) : '';
      }
      return acc;
    },
    {} as Record<string, string>
  );

  const queryParams = Object.entries(params || {}).reduce(
    (acc, [key, value]) => {
      if (!pathPart.includes(`:${key}`) && value !== undefined) {
        acc[key] = String(value);
      }
      return acc;
    },
    {} as Record<string, string>
  );

  let formattedPath = Object.entries(pathParams).reduce(
    (acc, [key, value]) => acc.replace(`:${key}`, value),
    pathPart
  );

  const baseUrlWithoutSlash = baseUrl.replace(/\/$/, '');
  formattedPath = formattedPath.replace(/^\//, '');
  const fullUrl = `${baseUrlWithoutSlash}/${formattedPath}`;

  const urlObj = new URL(fullUrl);

  const searchParams = new Map();
  if (existingQuery) {
    new URLSearchParams(existingQuery).forEach((value, key) => {
      searchParams.set(key, value);
    });
  }

  Object.entries(queryParams)
    .sort((a, b) => {
      // First those that start with a capital letter
      if (
        a[0][0] !== b[0][0] &&
        (a[0][0].toUpperCase() === a[0][0] || b[0][0].toUpperCase() === b[0][0])
      ) {
        return b[0].localeCompare(a[0]);
      }
      // then alphabetical order
      return a[0].localeCompare(b[0]);
    })
    .forEach(([key, value]) => {
      searchParams.set(key, value);
    });

  const queryString = Array.from(searchParams.entries())
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
    )
    .join('&');

  return queryString
    ? `${urlObj.origin}${urlObj.pathname}?${queryString}`
    : `${urlObj.origin}${urlObj.pathname}`;
};

export { formatUrl };
