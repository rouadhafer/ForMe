import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  form!: FormGroup;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      profession: [''],

      // optional partner fields
      partnerId: [null],
      partnerCode: ['']
    });
  }

  submit() {
    this.error = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;

    // enforce your backend rule: partnerId & partnerCode together
    const hasOnePartnerField =
      (v.partnerId !== null && v.partnerId !== undefined) || (v.partnerCode && v.partnerCode.trim() !== '');

    const hasBothPartnerFields =
      (v.partnerId !== null && v.partnerId !== undefined) && (v.partnerCode && v.partnerCode.trim() !== '');

    if (hasOnePartnerField && !hasBothPartnerFields) {
      this.error = 'partnerId and partnerCode are required together';
      return;
    }

    this.loading = true;

    this.auth.register({
      firstName: v.firstName,
      lastName: v.lastName,
      email: v.email,
      password: v.password,
      profession: v.profession,
      partnerId: hasBothPartnerFields ? Number(v.partnerId) : null,
      partnerCode: hasBothPartnerFields ? v.partnerCode : null
    }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/login');
      },
      error: (e: HttpErrorResponse) => {
        this.loading = false;
        this.error = e?.error?.message ?? 'Registration failed';
      }
    });
  }
}
