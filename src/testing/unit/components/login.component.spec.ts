/**
 * Pruebas unitarias adicionales para LoginComponent
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginComponent } from '../../../app/feature/login/login/login.component';
import { LoginService } from '../../../app/feature/login/shared/services/login/login.service';
import { LoginMockService } from '../../../../hacker-rank/test/data/login-mock.service';

describe('LoginComponent - Additional Tests', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockLoginService: jasmine.SpyObj<LoginService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let loginMockService: LoginMockService;

  beforeEach(async () => {
    // Arrange - Setup común
    const loginServiceSpy = jasmine.createSpyObj('LoginService', ['login']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigateByUrl']);

    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: LoginService, useValue: loginServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    mockLoginService = TestBed.inject(LoginService) as jasmine.SpyObj<LoginService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    loginMockService = new LoginMockService();
    
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize form with empty values', () => {
      // Assert
      expect(component.loginForm.get('email')?.value).toBe('');
      expect(component.loginForm.get('password')?.value).toBe('');
    });

    it('should have pristine form on initialization', () => {
      // Assert
      expect(component.loginForm.pristine).toBeTruthy();
      expect(component.loginForm.dirty).toBeFalsy();
    });

    it('should have valid form structure', () => {
      // Assert
      expect(component.loginForm.get('email')).toBeTruthy();
      expect(component.loginForm.get('password')).toBeTruthy();
    });

    it('should redirect if token exists on init', () => {
      // Arrange
      localStorage.setItem('token', 'existing-token');
      spyOn(component, 'redirectUsers');

      // Act
      component.ngOnInit();

      // Assert
      expect(component.redirectUsers).toHaveBeenCalled();
    });
  });

  describe('Form Validation', () => {
    it('should be invalid when both fields are empty', () => {
      // Arrange & Act
      component.loginForm.patchValue({ email: '', password: '' });

      // Assert
      expect(component.loginForm.valid).toBeFalsy();
      expect(component.loginForm.get('email')?.valid).toBeFalsy();
      expect(component.loginForm.get('password')?.valid).toBeFalsy();
    });

    it('should be invalid with invalid email format', () => {
      // Arrange & Act
      component.loginForm.patchValue({ 
        email: 'invalid-email', 
        password: 'cityslicka' 
      });

      // Assert
      expect(component.loginForm.get('email')?.valid).toBeFalsy();
      expect(component.loginForm.get('email')?.hasError('email')).toBeTruthy();
    });

    it('should be invalid with short password', () => {
      // Arrange & Act
      component.loginForm.patchValue({ 
        email: 'eve.holt@reqres.in', 
        password: '123' 
      });

      // Assert
      expect(component.loginForm.get('password')?.valid).toBeFalsy();
      expect(component.loginForm.get('password')?.hasError('minlength')).toBeTruthy();
    });

    it('should be valid with correct email and password', () => {
      // Arrange & Act
      component.loginForm.patchValue({ 
        email: 'eve.holt@reqres.in', 
        password: 'cityslicka' 
      });

      // Assert
      expect(component.loginForm.valid).toBeTruthy();
      expect(component.loginForm.get('email')?.valid).toBeTruthy();
      expect(component.loginForm.get('password')?.valid).toBeTruthy();
    });

    it('should handle various email formats', () => {
      const testCases = [
        { email: 'test@example.com', valid: true },
        { email: 'user.name+tag@domain.co.uk', valid: true },
        { email: 'plaintext', valid: false },
        { email: '@domain.com', valid: false },
        { email: 'user@', valid: false },
        { email: '', valid: false }
      ];

      testCases.forEach(testCase => {
        // Arrange & Act
        component.loginForm.patchValue({ 
          email: testCase.email, 
          password: 'password123' 
        });

        // Assert
        expect(component.loginForm.get('email')?.valid).toBe(testCase.valid);
      });
    });

    it('should handle password length validation', () => {
      const passwordTests = [
        { password: '1234567', valid: false }, // 7 chars
        { password: '12345678', valid: true }, // 8 chars
        { password: 'verylongpassword123', valid: true } // long password
      ];

      passwordTests.forEach(test => {
        // Arrange & Act
        component.loginForm.patchValue({ 
          email: 'test@example.com', 
          password: test.password 
        });

        // Assert
        expect(component.loginForm.get('password')?.valid).toBe(test.valid);
      });
    });
  });

  describe('Login Process', () => {
    it('should call login service with correct parameters', async () => {
      // Arrange
      const loginData = { email: 'eve.holt@reqres.in', password: 'cityslicka' };
      const mockResponse = { token: 'QpwL5tke4Pnpja7X4' };
      mockLoginService.login.and.returnValue(Promise.resolve(mockResponse));
      spyOn(component, 'redirectUsers');
      
      component.loginForm.patchValue(loginData);

      // Act
      await component.onLogin();

      // Assert
      expect(mockLoginService.login).toHaveBeenCalledWith(loginData);
    });

    it('should store token in localStorage on successful login', async () => {
      // Arrange
      const loginData = { email: 'eve.holt@reqres.in', password: 'cityslicka' };
      const mockResponse = { token: 'QpwL5tke4Pnpja7X4' };
      mockLoginService.login.and.returnValue(Promise.resolve(mockResponse));
      spyOn(localStorage, 'setItem');
      spyOn(component, 'redirectUsers');
      
      component.loginForm.patchValue(loginData);

      // Act
      await component.onLogin();

      // Assert
      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'QpwL5tke4Pnpja7X4');
    });

    it('should redirect users on successful login', async () => {
      // Arrange
      const loginData = { email: 'eve.holt@reqres.in', password: 'cityslicka' };
      const mockResponse = { token: 'QpwL5tke4Pnpja7X4' };
      mockLoginService.login.and.returnValue(Promise.resolve(mockResponse));
      spyOn(component, 'redirectUsers');
      
      component.loginForm.patchValue(loginData);

      // Act
      await component.onLogin();

      // Assert
      expect(component.redirectUsers).toHaveBeenCalled();
    });

    it('should handle login errors gracefully', async () => {
      // Arrange
      const loginData = { email: 'wrong@example.com', password: 'wrongpass' };
      const errorResponse = new Error('Login failed');
      mockLoginService.login.and.returnValue(Promise.reject(errorResponse));
      spyOn(console, 'error');
      spyOn(window, 'alert');
      
      component.loginForm.patchValue(loginData);

      // Act
      await component.onLogin();

      // Assert
      expect(console.error).toHaveBeenCalledWith('Error en login:', errorResponse);
      expect(window.alert).toHaveBeenCalledWith('Error en el login. Verifica tus credenciales.');
    });

    it('should not attempt login with invalid form', async () => {
      // Arrange
      component.loginForm.patchValue({ email: 'invalid', password: '' });

      // Act
      await component.onLogin();

      // Assert
      expect(mockLoginService.login).not.toHaveBeenCalled();
      expect(component.loginForm.touched).toBeTruthy();
    });

    it('should mark all fields as touched when form is invalid', async () => {
      // Arrange
      component.loginForm.patchValue({ email: '', password: '' });

      // Act
      await component.onLogin();

      // Assert
      expect(component.loginForm.get('email')?.touched).toBeTruthy();
      expect(component.loginForm.get('password')?.touched).toBeTruthy();
    });
  });

  describe('Error Message Methods', () => {
    it('should return correct email error message for required field', () => {
      // Arrange
      const emailControl = component.loginForm.get('email');
      emailControl?.setValue('');
      emailControl?.markAsTouched();

      // Act
      const errorMessage = component.emailErrors;

      // Assert
      expect(errorMessage).toBe('Email is required');
    });

    it('should return null when email is valid', () => {
      // Arrange
      const emailControl = component.loginForm.get('email');
      emailControl?.setValue('test@example.com');
      emailControl?.markAsTouched();

      // Act
      const errorMessage = component.emailErrors;

      // Assert
      expect(errorMessage).toBeNull();
    });

    it('should return correct password error message for required field', () => {
      // Arrange
      const passwordControl = component.loginForm.get('password');
      passwordControl?.setValue('');
      passwordControl?.markAsTouched();

      // Act
      const errorMessage = component.passwordErrors;

      // Assert
      expect(errorMessage).toBe('Password is required');
    });

    it('should return correct password error message for minlength', () => {
      // Arrange
      const passwordControl = component.loginForm.get('password');
      passwordControl?.setValue('123');
      passwordControl?.markAsTouched();

      // Act
      const errorMessage = component.passwordErrors;

      // Assert
      expect(errorMessage).toBe('The minimum of characters will be 8');
    });

    it('should return null when password is valid', () => {
      // Arrange
      const passwordControl = component.loginForm.get('password');
      passwordControl?.setValue('validpassword');
      passwordControl?.markAsTouched();

      // Act
      const errorMessage = component.passwordErrors;

      // Assert
      expect(errorMessage).toBeNull();
    });
  });

  describe('Edge Cases and Security', () => {
    it('should handle empty token response', async () => {
      // Arrange
      const loginData = { email: 'eve.holt@reqres.in', password: 'cityslicka' };
      const mockResponse = { token: '' };
      mockLoginService.login.and.returnValue(Promise.resolve(mockResponse));
      spyOn(localStorage, 'setItem');
      spyOn(component, 'redirectUsers');
      
      component.loginForm.patchValue(loginData);

      // Act
      await component.onLogin();

      // Assert
      expect(localStorage.setItem).toHaveBeenCalledWith('token', '');
    });

    it('should handle special characters in password', () => {
      // Arrange & Act
      component.loginForm.patchValue({ 
        email: 'test@example.com', 
        password: 'P@ssw0rd!@#$%^&*()' 
      });

      // Assert
      expect(component.loginForm.get('password')?.valid).toBeTruthy();
    });

    it('should handle very long passwords', () => {
      // Arrange
      const longPassword = 'a'.repeat(1000);
      
      // Act
      component.loginForm.patchValue({ 
        email: 'test@example.com', 
        password: longPassword 
      });

      // Assert
      expect(component.loginForm.get('password')?.valid).toBeTruthy();
    });
  });

  describe('Integration with Mock Service', () => {
    it('should be compatible with mock login service', async () => {
      // Arrange
      const mockUser = { email: 'test@example.com', password: 'password123' };

      // Act
      const mockResponse = await loginMockService.login(mockUser);

      // Assert
      expect(mockResponse.token).toBeDefined();
      expect(typeof mockResponse.token).toBe('string');
      expect(mockResponse.token).toBe('QpwL5tke4Pnpja7X4');
    });

    it('should handle mock service response format', async () => {
      // Arrange
      const testUser = { email: 'eve.holt@reqres.in', password: 'cityslicka' };

      // Act
      const mockResponse = await loginMockService.login(testUser);

      // Assert
      expect(mockResponse).toEqual({ token: 'QpwL5tke4Pnpja7X4' });
    });

    it('should work with different user inputs', async () => {
      // Arrange
      const users = [
        { email: 'user1@test.com', password: 'pass1' },
        { email: 'user2@test.com', password: 'pass2' },
        { email: 'user3@test.com', password: 'pass3' }
      ];

      // Act & Assert
      for (const user of users) {
        const response = await loginMockService.login(user);
        expect(response.token).toBe('QpwL5tke4Pnpja7X4');
      }
    });
  });

  describe('Navigation and Redirect', () => {
    it('should call redirectUsers method', () => {
      // Act
      component.redirectUsers();

      // Assert
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/users/list');
    });

    it('should not redirect if no token on init', () => {
      // Arrange
      localStorage.clear();
      spyOn(component, 'redirectUsers');

      // Act
      component.ngOnInit();

      // Assert
      expect(component.redirectUsers).not.toHaveBeenCalled();
    });
  });
});