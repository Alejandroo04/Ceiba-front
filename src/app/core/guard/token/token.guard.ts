import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TokenGuard implements CanActivate {
  
  constructor(private readonly router: Router) {}
  
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    try {
      const token = localStorage.getItem('token');
      
      // Validar que el token existe, no es solo espacios en blanco, y no es 'null' o 'undefined' como string
      if (token && token.trim().length > 0 && token !== 'null' && token !== 'undefined') {
        return true;
      } else {
        this.router.navigate(['/login']);
        return false;
      }
    } catch (error) {
      // Si hay error accediendo a localStorage, denegar acceso
      this.router.navigate(['/login']);
      return false;
    }
  }
  
}
