import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit() {
  if (this.form.invalid) return;

  this.loading = true;
  this.error = null;

  const payload = {
    email: this.form.value.email!,
    password: this.form.value.password!,
  };

  this.auth.login(payload).subscribe({
    next: () => {
      this.loading = false;

      if (this.auth.isAdmin()) {
        this.router.navigate(['/admin/dashboard']);
      } else {
        this.router.navigate(['/profile']);
      }
    },
    error: () => {
      this.error = 'Invalid credentials';
      this.loading = false;
    }
  });
}

}
