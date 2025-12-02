import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent]
})
export class RegisterComponent {
  regForm: FormGroup;
  msg = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.regForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  submit(){
    if (this.regForm.invalid) { this.regForm.markAllAsTouched(); return; }
    const v = this.regForm.value;
    try {
      this.auth.registerUser(v.name, v.email, v.password).subscribe(() => this.router.navigate(['/']));
    } catch(e: any) {
      this.msg = e?.message || 'Registration error';
    }
  }
}
