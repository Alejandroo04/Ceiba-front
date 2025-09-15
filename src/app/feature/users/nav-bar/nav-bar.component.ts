import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.scss'],
})
export class NavBarComponent implements OnInit {
  public mobileMenuOpen = false;

  constructor(
    private readonly router: Router,
  ) {
  }

  ngOnInit(): void {
  }

  public toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  public closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  /**
   * Este método no se puede modificar
   * */
  public logout(): void {
    this.router.navigateByUrl('/login');
    try {
      localStorage.removeItem('token');
    } catch (error) {
      // Si localStorage no está disponible, continuar con el logout
      console.warn('Could not remove token from localStorage:', error);
    }
  }
}
