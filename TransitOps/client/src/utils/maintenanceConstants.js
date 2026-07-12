export const MAINTENANCE_STATUSES = [
  { value: 'OPEN', label: 'Open' },
  { value: 'CLOSED', label: 'Closed' },
];

export const MAINTENANCE_TYPES = [
  { value: 'ROUTINE', label: 'Routine' },
  { value: 'REPAIR', label: 'Repair' },
  { value: 'INSPECTION', label: 'Inspection' },
  { value: 'EMERGENCY', label: 'Emergency' },
  { value: 'TIRE', label: 'Tire' },
  { value: 'ENGINE', label: 'Engine' },
  { value: 'BODY', label: 'Body' },
  { value: 'OTHER', label: 'Other' },
];

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const toDateInputValue = (value) => {
  if (!value) return '';
  const d = new Date(value);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};
