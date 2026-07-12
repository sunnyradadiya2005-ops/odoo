import api from './api';
import { tokenStorage } from '../utils/tokenStorage';

export const getReports = async () => {
  const { data } = await api.get('/reports');
  return data.data;
};

export const downloadReport = async (format, type = 'summary') => {
  const token = tokenStorage.getAccessToken();
  const url =
    format === 'pdf'
      ? '/api/reports/export/pdf'
      : `/api/reports/export/csv?type=${encodeURIComponent(type)}`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error('Export failed');
  }

  const blob = await response.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = format === 'pdf' ? 'transitops-report.pdf' : `transitops-${type}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};
