import { Component, inject, OnInit, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StudentService } from '../services/student.service';
import { Student } from '../models/student.model';
import { RouterLink, Router, ActivatedRoute } from "@angular/router";

@Component({
  selector: 'app-edit-student',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './edit-student.html',
  styleUrls: ['../student/student.css'],
})
export class EditStudentComponent implements OnInit {

  private studentService = inject(StudentService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private form = viewChild.required<NgForm>('form');

  submitted: boolean = false;
  passwordError: string = '';
  passwordsMatch: string = '';
  correctEmail: boolean = true;
  registrationNumberUnique: boolean = true;
  uniqueEmail: boolean = true;
  userNameUnique: boolean = true;
  originalUsername: string = '';
  originalEmail: string = '';
  originalRegistrationNumber: string = '';
  passwordEqual : boolean = true

  calculateIndex(originalUsername: string) {
    const index = this.studentService.details.findIndex(detail => detail.username === originalUsername);
    console.log(index);
    return index;
  }

  student: Student = {
    name: '',
    username: '',
    email: '',
    registration_number: '',
    password: ''
  };

  confirmPasswordValue: string = '';


  ngOnInit() {

    this.route.queryParams.subscribe(params => {
      const username = params['username'];
      if (username) {
        const studentToEdit = this.studentService.getStudentByUsername(username);
        if (studentToEdit) {
          this.student = { ...studentToEdit };
          this.originalUsername = studentToEdit.username;
          this.originalEmail = studentToEdit.email;
          this.originalRegistrationNumber = studentToEdit.registration_number;
          this.confirmPasswordValue = studentToEdit.password;

          setTimeout(() => {
            this.form().controls['email'].setValue(studentToEdit.email);
            this.form().controls['name'].setValue(studentToEdit.name);
            this.form().controls['username'].setValue(studentToEdit.username);
            this.form().controls['password'].setValue(studentToEdit.password);
            this.form().controls['registrationNumber'].setValue(studentToEdit.registration_number);
          }, 1)

        } else {
          this.router.navigate(['/list']);
        }
      } else {
        this.router.navigate(['/list']);
      }
    });

  }

  validateEmail(email: string, control: any) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  this.correctEmail = emailRegex.test(email);
  
  
  const currentErrors = { ...(control.control.errors || {}) };
  
  if (!this.correctEmail) {

    this.uniqueEmail = true; 
    currentErrors.invalidEmail = true;
    delete currentErrors.notUnique; 
  } else {
    
    delete currentErrors.invalidEmail;
    
    const exists = this.studentService.details.find(
      detail => detail.email === email && detail.email !== this.originalEmail
    );
    
    this.uniqueEmail = !exists;
    
    if (exists) {
      currentErrors.notUnique = true;
    } else {
      delete currentErrors.notUnique;
    }
  }
  
  const finalErrors = Object.keys(currentErrors).length === 0 ? null : currentErrors;
  control.control.setErrors(finalErrors);
}

  validatePassword(password: string) {
    this.passwordError = '';

    if (password.length == 0) {
      this.passwordError = 'Password is required.'
    }
    else if (password.length < 8) {
      this.passwordError = 'Password must be at least 8 characters long.';
    } else if (!/[A-Z]/.test(password)) {
      this.passwordError = 'Password must contain at least one uppercase letter.';
    } else if (!/[0-9]/.test(password)) {
      this.passwordError = 'Password must contain at least one digit.';
    }
  }

  validateConfirmPassword(password: string, confirmPassword: string, control: any) {
    this.passwordsMatch = '';

    if (confirmPassword.length == 0) {
      this.passwordsMatch = 'Confirm Password is required.';
    }
    else if (password !== confirmPassword) {
      this.passwordsMatch = 'Passwords do not match.';
    }
    this.passwordEqual = password === confirmPassword;
  }

  validateRegistrationNumber(registrationNumber: string, control: any) {
  if (!control?.control) return;
  
  const trimmedValue = registrationNumber ? registrationNumber.trim() : '';
  
  if (!trimmedValue) {
    this.registrationNumberUnique = true;
    
    const currentErrors = { ...(control.control.errors || {}) };
    delete currentErrors.notUnique;
    
    const finalErrors = Object.keys(currentErrors).length === 0 ? null : currentErrors;
    control.control.setErrors(finalErrors);
    return;
  }
  
  // Check uniqueness but exclude current student's registration number
  const exists = this.studentService.details.find(
    detail => detail.registration_number === trimmedValue && 
              detail.registration_number !== this.originalRegistrationNumber
  );

  const currentErrors = { ...(control.control.errors || {}) };

  if (exists) {
    this.registrationNumberUnique = false;
    currentErrors.notUnique = true;
  } else {
    this.registrationNumberUnique = true;
    delete currentErrors.notUnique;
  }

  const finalErrors = Object.keys(currentErrors).length === 0 ? null : currentErrors;
  control.control.setErrors(finalErrors);
}

validateUserNameUniqueness(username: string, control: any) {
  if (!control?.control) return;

  if (!username) {
    this.userNameUnique = true;
    if (control.control.value === '' || control.control.value === null) {
      control.control.setErrors({ required: true });
    }
    return;
  }

  // Check uniqueness but exclude current student's username
  const exists = this.studentService.details.some(
    detail => detail.username === username && 
              detail.username !== this.originalUsername
  );

  const currentErrors = { ...(control.control.errors || {}) };

  if (exists) {
    this.userNameUnique = false;
    currentErrors.notUnique = true;
  } else {
    this.userNameUnique = true;
    delete currentErrors.notUnique;
  }

  // Remove required error if there's some text
  if (username.length > 0 && currentErrors.required) {
    delete currentErrors.required;
  }

  // Handle minlength error
  if (username.length < 10 && username.length > 0) {
    currentErrors.minlength = {
      requiredLength: 10,
      actualLength: username.length
    };
    delete currentErrors.required;
  }

  const finalErrors = Object.keys(currentErrors).length === 0 ? null : currentErrors;
  control.control.setErrors(finalErrors);
}

  getOriginalFormDetails() {
    return this.studentService.getStudentByUsername(this.originalUsername);
  }

  onSubmit(formData: NgForm) {
    this.submitted = true;
    if (formData.form.valid && this.passwordEqual && this.registrationNumberUnique && this.userNameUnique && this.uniqueEmail && this.correctEmail) {
      const enteredName = formData.form.value.name;
      const enteredUserName = formData.form.value.username;
      const enteredEmail = formData.form.value.email;
      const enteredRegistrationNumber = formData.form.value.registrationNumber;
      const enteredPassword = formData.form.value.password;

      const newStudent: Student = {
        name: enteredName,
        username: enteredUserName,
        email: enteredEmail,
        registration_number: enteredRegistrationNumber,
        password: enteredPassword
      }

      const index = this.calculateIndex(this.originalUsername);
      this.studentService.removeDetails(this.originalUsername);
      this.studentService.addAtPlace(newStudent, index);
      this.studentService.saveDetails();
      console.log(this.studentService.details);
      this.router.navigate(['/list']);
    }
  }
}
