import { useMutation } from '@tanstack/react-query';

import { peopleService } from '@/services/peopleService';
import type { ApiError } from '@/services/httpClient';
import type { EmployeeListParams } from '@/features/people/types';

/** Downloads every person matching the filters as CSV via a temporary link. */
export function useExportPeople() {
  return useMutation<string, ApiError, EmployeeListParams>({
    mutationFn: async (params) => {
      const { blob, filename } = await peopleService.exportCsv(params);
      const name = filename ?? `people-${new Date().toISOString().slice(0, 10)}.csv`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      return name;
    },
  });
}
