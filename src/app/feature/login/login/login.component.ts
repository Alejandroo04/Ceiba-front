import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoginService } from '../shared/services/login/login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit{
  public loginForm: FormGroup;

  constructor(
    private readonly router: Router,
    private readonly formBuilder: FormBuilder,
    private readonly loginService: LoginService,
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit(): void {
    // Si ya hay un token, redirigir a la página principal
    if (localStorage.getItem('token')) {
      this.redirectUsers();
    }
  }

  public async onLogin(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    try {
      const credentials = this.loginForm.value;
      const response = await this.loginService.login(credentials);
      localStorage.setItem('token', response.token);
      this.redirectUsers();
    } catch (error) {
      console.error('Error en login:', error);
      alert('Error en el login. Verifica tus credenciales.');
    }
  }

  public get emailErrors(): string | null {
    const emailControl = this.loginForm.get('email');
    if (emailControl && emailControl.invalid && emailControl.touched) {
      if (emailControl.errors && emailControl.errors['required']) {
        return 'Email is required';
      }
    }
    return null;
  }

  public get passwordErrors(): string | null {
    const passwordControl = this.loginForm.get('password');
    if (passwordControl && passwordControl.invalid && passwordControl.touched) {
      if (passwordControl.errors && passwordControl.errors['required']) {
        return 'Password is required';
      }
      if (passwordControl.errors && passwordControl.errors['minlength']) {
        return 'The minimum of characters will be 8';
      }
    }
    return null;
  }

  /**
   * Este método no se puede modificar
   * */
  public redirectUsers(): void {
    this.router.navigateByUrl('/users/list');
  }

}
