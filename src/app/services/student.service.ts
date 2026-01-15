import { Injectable } from '@angular/core';
import { Student } from '../models/student.model';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
details : Student[] = [];

StorePage : number = 1;
StoreSearchTerm : string = ''; 


updatePage(page: number) {
  this.StorePage = page;
  console.log(this.StorePage);
}
updateSearchTerm(term: string) {
  this.StoreSearchTerm = term;
  console.log(this.StoreSearchTerm);
}

// filteredDetails : Student[] = [...this.details];

addDetails(details : Student){
  this.details.unshift(details);
}

removeDetails(username : string){                                                     
    this.details = this.details.filter(detail => detail.username !== username);
    
}

addAtPlace(Student : Student , index : number){
   this.details.splice(index, 0, Student);
}

getStudentByUsername(username : string){
  return this.details.find(detail => detail.username === username);
}

saveDetails(){
  localStorage.setItem('details', JSON.stringify(this.details));
}

loadDetails(){
  const details = localStorage.getItem('details');
  if(details){
    this.details = JSON.parse(details);
  }
}

// onSearch(username : string) {
//   const arr = [];
//   if (!username || username.trim() === '') {
//     this.filteredDetails = [...this.details];
//     return;
//   }
  
//   this.filteredDetails = this.details.filter(detail => 
//     detail.username.toLowerCase().includes(username.toLowerCase())
//   );

// }

getDetails(){
  return this.details;
}

getSearchTerm(){
  return this.StoreSearchTerm;
}

getPage(){
  return this.StorePage;
}

// getFilteredDetails(){
//   return this.filteredDetails;
// }

}
