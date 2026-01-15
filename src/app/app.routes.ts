import { Routes } from '@angular/router';
import { StudentList } from './student-list/student-list';
import { StudentComponent} from './student/student';
import { EditStudentComponent } from './edit-student/edit-student';

export const routes: Routes = [
  { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: 'list', component: StudentList }, // List is here
  { path: 'add-details', component: StudentComponent , 
    // canDeactivate : [canLeaveEditPage]
  }, // For
  
  {
    path : 'edit', component : EditStudentComponent
  }

];
