import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf, AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf, AsyncPipe],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  private auth = inject(AuthService);

  isLoggedIn$ = this.auth.isLoggedIn$;

  logout() {
    this.auth.logout();
  }
}

