import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { StudentService } from '../services/student.service';
import { Student } from '../models/student.model';
import { RouterLink , Router} from "@angular/router";

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './student.html',
  styleUrls: ['./student.css'],
})
export class StudentComponent {

  private studentService = inject(StudentService);
  private router = inject(Router);
  
  submitted : boolean = false;
  passwordError: string = '';
  passwordsMatch: string = '';
  correctEmail: boolean = true;
  registrationNumberUnique: boolean = true;
  uniqueRegistrationNumber: any;
  uniqueEmail: boolean = true;
  userNameUnique: boolean = true;
  uniqueUsername: any;
  passwordEqual : boolean = true;


  validateEmail(email: string, control: any) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;;
    this.correctEmail = emailRegex.test(email);

    if (!this.correctEmail) {
      control.control.setErrors({ invalidEmail: true });
    }
    else {
      control.control.setErrors(null);
    }
  }

  validatePassword(password: string) {
    this.passwordError = '';

    if (!password) {
      return;
    }
    if (password.length < 8) {
      this.passwordError = 'Password must be at least 8 characters long.';
    } else if (!/[A-Z]/.test(password)) {
      this.passwordError = 'Password must contain at least one uppercase letter.';
    } else if (!/[0-9]/.test(password)) {
      this.passwordError = 'Password must contain at least one digit.';
    }

  }

  validateConfirmPassword(password: string, confirmPassword: string, control: any) {
    this.passwordsMatch = '';
    if (confirmPassword.length ==0) {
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
  
  const exists = this.studentService.details.find(
    detail => detail.registration_number === trimmedValue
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

  const exists = this.studentService.details.some(
    detail => detail.username === username
  );


  const currentErrors = { ...(control.control.errors || {}) };

  if (exists) {
    this.userNameUnique = false;
    currentErrors.notUnique = true;
  } else {
    this.userNameUnique = true;
    delete currentErrors.notUnique;
  }

  if (username.length > 0 && currentErrors.required) {
    delete currentErrors.required;
  }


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

  validateEmailUniqueness(email: string, control: any) {
    const exists = this.studentService.details.find(
      detail => detail.email === email
    );

    if (exists) {
      this.uniqueEmail = false;
      control.control.setErrors({ notUnique: true });
    } else {
      this.uniqueEmail = true;
      control.control.setErrors(null);
    }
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
      this.studentService.addDetails(newStudent);
      this.studentService.saveDetails();
      this.studentService.updatePage(1);
      formData.form.reset();
      this.router.navigate([''], {
      replaceUrl : true
    });
    }
  }
}

// export const canLeaveEditPage : CanDeactivateFn<StudentComponent> = (component) => {
//   if(component.submitted) {
//     return true;
//   }
//     if (component.formModified) {
//         return window.confirm('Do you want to discard the changes?');
//     }
//     return true;
// }

