export type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

/**
 * Page numbers to show: first, last, the current page and one neighbour each
 * side, with an ellipsis only where it hides two or more pages.
 * e.g. 12 pages, page 5 -> 1 … 4 5 6 … 12
 */
export function pageWindow(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  const items: PageItem[] = [1];
  if (start === 3) items.push(2);
  else if (start > 3) items.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end === totalPages - 2) items.push(totalPages - 1);
  else if (end < totalPages - 2) items.push('ellipsis-end');
  items.push(totalPages);
  return items;
}
