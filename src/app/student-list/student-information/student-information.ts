import { Component , EventEmitter, inject, Input, Output} from '@angular/core';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-student-information',
  standalone: true,
  imports: [],
  templateUrl: './student-information.html',
  styleUrls: ['./student-information.css'],
})
export class StudentInformation {
  private studentService = inject(StudentService);
  private router = inject(Router);
  @Input() student: Student = {
  username: '',
  password: '',
  email: '',
  name: '',
  registration_number: ''
};

 @Output() onDeleteEvent = new EventEmitter<string>();

onDelete(username : string) {
  const flag = window.confirm('Are you sure you want to delete this student?');
  if (flag) {
    this.onDeleteEvent.emit(username);
  }
}

onEdit(event : Event) {
  this.router.navigate(['edit'],{
    queryParams: { username: this.student.username },
    
  });
}
}
