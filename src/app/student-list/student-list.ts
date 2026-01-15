import { Component, inject, OnInit } from '@angular/core';
import { StudentService } from '../services/student.service';
import { Student } from '../models/student.model';
import { StudentInformation } from './student-information/student-information';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from '../pagination/pagination';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [StudentInformation, RouterLink, FormsModule, PaginationComponent, CommonModule],
  templateUrl: './student-list.html',
  styleUrls: ['./student-list.css'],
})
export class StudentList implements OnInit {
  private studentService = inject(StudentService);

  currentPage: number = 1;
  itemsPerPage: number = 3;
  searchTerm: string = '';
  sortColumn: string = '';
  isAscending: boolean = true;

  allStudents: Student[] = [];

  filteredStudents: Student[] = [];

  displayedStudents: Student[] = [];

  ngOnInit() {
    this.studentService.loadDetails();
    this.currentPage = this.studentService.StorePage;

    this.searchTerm = this.studentService.StoreSearchTerm;
    this.allStudents = [...this.studentService.getDetails()];
    this.filteredStudents = [...this.allStudents];
    if (this.searchTerm.trim()) {
      this.filteredStudents = this.allStudents.filter(student =>
        student.username.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
      if (this.filteredStudents.length <= this.itemsPerPage) {
        this.currentPage = 1;
      }
    }
    this.onSearch()
    this.updateDisplayedStudents();
  }

  onSearch() {
    this.currentPage = 1;
   
    if (!this.searchTerm.trim()) {
      this.filteredStudents = [...this.allStudents];
    } else {
      this.filteredStudents = this.allStudents.filter(student =>
        student.username?.toLowerCase().includes(this.searchTerm.toLowerCase()) 
        || student.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) 
        || student.name?.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
    this.studentService.updateSearchTerm(this.searchTerm);
    this.updateDisplayedStudents();
  }

  onSort(column: 'username' | 'email' | 'name' | 'registration_number') {
    if (this.sortColumn === column) {
      this.isAscending = !this.isAscending;
    } else {
      this.sortColumn = column;
      this.isAscending = true;
    }
    
    this.filteredStudents.sort((a, b) => {
    const valA = String(a[column] || '');
    const valB = String(b[column] || '');
    const comparison = valA.localeCompare(valB, undefined, { 
      numeric: true, 
      sensitivity: 'base' 
    });

    return this.isAscending ? comparison : -comparison;
  });
  this.updateDisplayedStudents();
  }


  onDelete(username: string) {
    this.studentService.removeDetails(username);
    this.studentService.saveDetails();
    if (this.currentPage > 1 && this.displayedStudents.length === 1) {
      this.currentPage--;
    }
    this.allStudents = [...this.studentService.getDetails()];
    this.filteredStudents = [...this.allStudents];
    this.searchTerm = '';
    this.updateDisplayedStudents();
  }


  updateDisplayedStudents() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;


    this.displayedStudents = this.filteredStudents.slice(startIndex, endIndex);
  }

  handlePageChange(page: number) {
    this.currentPage = page;
    this.studentService.updatePage(page);
    this.updateDisplayedStudents();
  }


}