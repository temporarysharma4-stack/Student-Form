import { Component , Input , Output , EventEmitter } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [],
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
})
export class PaginationComponent{
  @Input() totalItems: number = 0;
  @Input() itemsPerPage: number = 3;
  @Input() currentPage: number = 1;
  @Output() changePage = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.changePage.emit(page);
    }
  }
 
 get getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = this.totalPages;
    
    const startPage = 1; 
    let endPage = startPage + maxVisiblePages - 1;
    
    if (endPage > this.totalPages) {
      endPage = this.totalPages;
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
}
}