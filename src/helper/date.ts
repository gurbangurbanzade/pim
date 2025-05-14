export const formatDate = (dateString: string): string => {
  if (!dateString) return '-';

  const date = new Date(dateString);

  return date.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

export const formatDateWithTime = (dateString: string): string => {
  if (!dateString) return '-';

  const date = new Date(dateString);

  return date.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTimeForQuery = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

export const getDateRange = (rangeType: string) => {
  const today = new Date();

  const endDateObj = new Date(today);
  endDateObj.setHours(23, 59, 59, 999);

  let startDateObj: Date;
  let value = 'Bugün';

  switch (rangeType) {
    case 'today':
      startDateObj = new Date(today);
      startDateObj.setHours(0, 0, 0, 0);
      value = 'Bugün';
      break;

    case 'last-week':
      startDateObj = new Date(today);
      startDateObj.setDate(today.getDate() - 6);
      startDateObj.setHours(0, 0, 0, 0);
      value = 'Son 7 Gün';
      break;

    case 'last-month':
      startDateObj = new Date(today);
      startDateObj.setMonth(today.getMonth() - 1);
      startDateObj.setHours(0, 0, 0, 0);
      value = 'Son 30 Gün';
      break;

    default:
      throw new Error('Invalid range type');
  }

  const startDate = formatDateTimeForQuery(startDateObj);
  const endDate = formatDateTimeForQuery(endDateObj);
  return { value, startDate, endDate };
};
