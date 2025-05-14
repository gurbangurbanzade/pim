import { Pagination as IPagination } from '@/types/domain/shared/pagination';
import { cn } from '@/lib/utils';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from '@/components/ui/pagination';

interface IPaginator {
  pagination: IPagination;
  handlePageChange: (page: number) => void;
}

const Paginator = ({ pagination, handlePageChange }: IPaginator) => {
  const { currentPage, maxPage } = pagination;
  const visiblePages = 2;
  const boundaryPages = 1;

  const createPageRange = (start: number, end: number) => {
    return Array.from({ length: end - start + 1 }, (_, idx) => start + idx);
  };

  let pageNumbers: (number | string)[] = [];
  if (maxPage <= 1 + 2 * boundaryPages + 2 * visiblePages) {
    pageNumbers = createPageRange(1, maxPage);
  } else {
    const startPages = createPageRange(1, boundaryPages);
    const endPages = createPageRange(maxPage - boundaryPages + 1, maxPage);

    const rangeStart = Math.max(boundaryPages + 1, currentPage - visiblePages);
    const rangeEnd = Math.min(maxPage - boundaryPages, currentPage + visiblePages);

    pageNumbers = [
      ...startPages,
      ...(rangeStart > boundaryPages + 1 ? ['...'] : []),
      ...createPageRange(rangeStart, rangeEnd),
      ...(rangeEnd < maxPage - boundaryPages ? ['...'] : []),
      ...endPages
    ];
  }

  return (
    <div className="p-2">
      <Pagination className="justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={e => {
                e.preventDefault();
                if (currentPage !== 1) {
                  handlePageChange(currentPage === 1 ? 1 : currentPage - 1);
                }
              }}
              className={cn(['cursor-pointer', currentPage === 1 && 'cursor-not-allowed opacity-50'])}
            />
          </PaginationItem>
          <div className="hidden space-x-2 sm:flex">
            {pageNumbers.map((page, index) =>
              typeof page === 'number' ? (
                <PaginationItem key={page}>
                  <PaginationLink
                    isActive={currentPage === page}
                    onClick={e => {
                      e.preventDefault();
                      if (currentPage !== page) {
                        handlePageChange(page);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ) : (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              )
            )}
          </div>
          <PaginationItem>
            <PaginationNext
              onClick={e => {
                e.preventDefault();
                if (currentPage !== maxPage) {
                  if (maxPage !== 0) {
                    handlePageChange(currentPage === maxPage ? currentPage : currentPage + 1);
                  }
                }
              }}
              className={cn(['cursor-pointer', currentPage === maxPage && 'cursor-not-allowed opacity-50'])}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};

export default Paginator;
