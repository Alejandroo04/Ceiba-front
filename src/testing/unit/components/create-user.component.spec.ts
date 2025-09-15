/**
 * Pruebas unitarias adicionales para CreateUserComponent
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CreateUserComponent } from '../../../app/feature/users/create-user/create-user.component';
import { UsersService } from '../../../app/feature/users/create-user/shared/services/users/users.service';
import { UsersMockService } from '../../../../hacker-rank/test/data/users-mock.service';

describe('CreateUserComponent - Additional Tests', () => {
  let component: CreateUserComponent;
  let fixture: ComponentFixture<CreateUserComponent>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let usersMockService: UsersMockService;

  beforeEach(async () => {
    // Arrange - Setup común
    const usersServiceSpy = jasmine.createSpyObj('UsersService', ['createUser']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigateByUrl']);

    await TestBed.configureTestingModule({
      declarations: [CreateUserComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: UsersService, useValue: usersServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateUserComponent);
    component = fixture.componentInstance;
    mockUsersService = TestBed.inject(UsersService) as jasmine.SpyObj<UsersService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    usersMockService = new UsersMockService();
    
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize form with empty values', () => {
      // Assert
      expect(component.createUserForm.get('name')?.value).toBe('');
      expect(component.createUserForm.get('job')?.value).toBe('');
    });

    it('should have pristine form on initialization', () => {
      // Assert
      expect(component.createUserForm.pristine).toBeTruthy();
      expect(component.createUserForm.dirty).toBeFalsy();
    });

    it('should have valid form structure', () => {
      // Assert
      expect(component.createUserForm.get('name')).toBeTruthy();
      expect(component.createUserForm.get('job')).toBeTruthy();
    });

    it('should initialize state variables correctly', () => {
      // Assert
      expect(component.isCreating).toBeFalsy();
      expect(component.showSuccessMessage).toBeFalsy();
    });
  });

  describe('Form Validation', () => {
    it('should be invalid when both fields are empty', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ name: '', job: '' });

      // Assert
      expect(component.createUserForm.valid).toBeFalsy();
      expect(component.createUserForm.get('name')?.valid).toBeFalsy();
      expect(component.createUserForm.get('job')?.valid).toBeFalsy();
    });

    it('should be invalid when name is empty', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ name: '', job: 'Developer' });

      // Assert
      expect(component.createUserForm.get('name')?.valid).toBeFalsy();
      expect(component.createUserForm.get('name')?.hasError('required')).toBeTruthy();
    });

    it('should be invalid when job is empty', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ name: 'John Doe', job: '' });

      // Assert
      expect(component.createUserForm.get('job')?.valid).toBeFalsy();
      expect(component.createUserForm.get('job')?.hasError('required')).toBeTruthy();
    });

    it('should be invalid when name is too short', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ name: 'J', job: 'Developer' });

      // Assert
      expect(component.createUserForm.get('name')?.valid).toBeFalsy();
      expect(component.createUserForm.get('name')?.hasError('minlength')).toBeTruthy();
    });

    it('should be invalid when job is too short', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ name: 'John Doe', job: 'D' });

      // Assert
      expect(component.createUserForm.get('job')?.valid).toBeFalsy();
      expect(component.createUserForm.get('job')?.hasError('minlength')).toBeTruthy();
    });

    it('should be valid with both fields filled correctly', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ name: 'John Doe', job: 'Developer' });

      // Assert
      expect(component.createUserForm.valid).toBeTruthy();
      expect(component.createUserForm.get('name')?.valid).toBeTruthy();
      expect(component.createUserForm.get('job')?.valid).toBeTruthy();
    });

    it('should handle special characters in name', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ 
        name: 'José María Ñuñez-González', 
        job: 'Developer' 
      });

      // Assert
      expect(component.createUserForm.get('name')?.valid).toBeTruthy();
    });

    it('should handle special characters in job', () => {
      // Arrange & Act
      component.createUserForm.patchValue({ 
        name: 'John Doe', 
        job: 'Senior Developer & Team Lead' 
      });

      // Assert
      expect(component.createUserForm.get('job')?.valid).toBeTruthy();
    });

    it('should handle very long names', () => {
      // Arrange
      const longName = 'A'.repeat(100);
      
      // Act
      component.createUserForm.patchValue({ name: longName, job: 'Developer' });

      // Assert
      expect(component.createUserForm.get('name')?.valid).toBeTruthy();
    });

    it('should handle very long job titles', () => {
      // Arrange
      const longJob = 'Senior Full Stack Developer with expertise in multiple technologies'.repeat(3);
      
      // Act
      component.createUserForm.patchValue({ name: 'John Doe', job: longJob });

      // Assert
      expect(component.createUserForm.get('job')?.valid).toBeTruthy();
    });
  });

  describe('User Creation Process', () => {
    it('should call users service with correct parameters', async () => {
      // Arrange
      const userData = { name: 'John Doe', job: 'Developer' };
      const mockResponse = { 
        name: 'John Doe', 
        job: 'Developer', 
        id: '123', 
        createdAt: '2024-01-01T10:00:00Z' 
      };
      mockUsersService.createUser.and.returnValue(Promise.resolve(mockResponse));
      spyOn(component, 'redirectToListUsers');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      await component.onCreateUser();

      // Assert
      expect(mockUsersService.createUser).toHaveBeenCalledWith(userData);
    });

    it('should set isCreating flag during operation', async () => {
      // Arrange
      const userData = { name: 'John Doe', job: 'Developer' };
      const mockResponse = { 
        name: 'John Doe', 
        job: 'Developer', 
        id: '123', 
        createdAt: '2024-01-01T10:00:00Z' 
      };
      mockUsersService.createUser.and.returnValue(Promise.resolve(mockResponse));
      spyOn(component, 'redirectToListUsers');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      const createPromise = component.onCreateUser();
      expect(component.isCreating).toBeTruthy(); // During creation
      
      await createPromise;
      
      // Assert
      expect(component.isCreating).toBeFalsy(); // After creation
    });

    it('should show success message and alert on successful creation', async () => {
      // Arrange
      const userData = { name: 'Jane Smith', job: 'Designer' };
      const mockResponse = { 
        name: 'Jane Smith', 
        job: 'Designer', 
        id: '456', 
        createdAt: '2024-01-01T10:00:00Z' 
      };
      mockUsersService.createUser.and.returnValue(Promise.resolve(mockResponse));
      spyOn(component, 'redirectToListUsers');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      await component.onCreateUser();

      // Assert
      expect(component.showSuccessMessage).toBeTruthy();
      expect(window.alert).toHaveBeenCalledWith('Usuario Jane Smith creado exitosamente con ID: 456');
    });

    it('should redirect to users list on successful creation', async () => {
      // Arrange
      const userData = { name: 'Jane Smith', job: 'Designer' };
      const mockResponse = { 
        name: 'Jane Smith', 
        job: 'Designer', 
        id: '456', 
        createdAt: '2024-01-01T10:00:00Z' 
      };
      mockUsersService.createUser.and.returnValue(Promise.resolve(mockResponse));
      spyOn(component, 'redirectToListUsers');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      await component.onCreateUser();

      // Assert
      expect(component.redirectToListUsers).toHaveBeenCalled();
    });

    it('should handle creation errors gracefully', async () => {
      // Arrange
      const userData = { name: 'Error User', job: 'Error Job' };
      const errorResponse = new Error('Creation failed');
      mockUsersService.createUser.and.returnValue(Promise.reject(errorResponse));
      spyOn(console, 'error');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      await component.onCreateUser();

      // Assert
      expect(console.error).toHaveBeenCalledWith('Error creating user:', errorResponse);
      expect(window.alert).toHaveBeenCalledWith('Error creating user. Please try again.');
      expect(component.isCreating).toBeFalsy();
    });

    it('should not attempt creation with invalid form', async () => {
      // Arrange
      component.createUserForm.patchValue({ name: '', job: '' });

      // Act
      await component.onCreateUser();

      // Assert
      expect(mockUsersService.createUser).not.toHaveBeenCalled();
      expect(component.createUserForm.touched).toBeTruthy();
    });

    it('should mark all fields as touched when form is invalid', async () => {
      // Arrange
      component.createUserForm.patchValue({ name: '', job: 'Developer' });

      // Act
      await component.onCreateUser();

      // Assert
      expect(component.createUserForm.get('name')?.touched).toBeTruthy();
      expect(component.createUserForm.get('job')?.touched).toBeTruthy();
    });
  });

  describe('Error Message Methods', () => {
    it('should return correct name error message for required field', () => {
      // Arrange
      const nameControl = component.createUserForm.get('name');
      nameControl?.setValue('');
      nameControl?.markAsTouched();

      // Act
      const errorMessage = component.nameErrors;

      // Assert
      expect(errorMessage).toBe('Name is required');
    });

    it('should return correct name error message for minlength', () => {
      // Arrange
      const nameControl = component.createUserForm.get('name');
      nameControl?.setValue('J');
      nameControl?.markAsTouched();

      // Act
      const errorMessage = component.nameErrors;

      // Assert
      expect(errorMessage).toBe('Name must have at least 2 characters');
    });

    it('should return null when name is valid', () => {
      // Arrange
      const nameControl = component.createUserForm.get('name');
      nameControl?.setValue('John Doe');
      nameControl?.markAsTouched();

      // Act
      const errorMessage = component.nameErrors;

      // Assert
      expect(errorMessage).toBeNull();
    });

    it('should return correct job error message for required field', () => {
      // Arrange
      const jobControl = component.createUserForm.get('job');
      jobControl?.setValue('');
      jobControl?.markAsTouched();

      // Act
      const errorMessage = component.jobErrors;

      // Assert
      expect(errorMessage).toBe('Job is required');
    });

    it('should return correct job error message for minlength', () => {
      // Arrange
      const jobControl = component.createUserForm.get('job');
      jobControl?.setValue('D');
      jobControl?.markAsTouched();

      // Act
      const errorMessage = component.jobErrors;

      // Assert
      expect(errorMessage).toBe('Job must have at least 2 characters');
    });

    it('should return null when job is valid', () => {
      // Arrange
      const jobControl = component.createUserForm.get('job');
      jobControl?.setValue('Developer');
      jobControl?.markAsTouched();

      // Act
      const errorMessage = component.jobErrors;

      // Assert
      expect(errorMessage).toBeNull();
    });
  });

  describe('Integration with Mock Service', () => {
    it('should be compatible with mock users service', async () => {
      // Act
      const mockResponse = await usersMockService.createUser();

      // Assert
      expect(mockResponse.name).toBeDefined();
      expect(mockResponse.job).toBeDefined();
      expect(mockResponse.id).toBeDefined();
      expect(mockResponse.createdAt).toBeDefined();
    });

    it('should handle mock service response structure', async () => {
      // Act
      const mockResponse = await usersMockService.createUser();

      // Assert
      expect(typeof mockResponse.name).toBe('string');
      expect(typeof mockResponse.job).toBe('string');
      expect(typeof mockResponse.id).toBe('string');
      expect(typeof mockResponse.createdAt).toBe('string');
    });
  });

  describe('Navigation and Routing', () => {
    it('should call redirectToListUsers method', () => {
      // Act
      component.redirectToListUsers();

      // Assert
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/users/list');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty response from service', async () => {
      // Arrange
      const userData = { name: 'Test User', job: 'Test Job' };
      const emptyResponse = {};
      mockUsersService.createUser.and.returnValue(Promise.resolve(emptyResponse as any));
      spyOn(component, 'redirectToListUsers');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      await component.onCreateUser();

      // Assert
      expect(component.redirectToListUsers).toHaveBeenCalled();
    });

    it('should reset isCreating flag even on error', async () => {
      // Arrange
      const userData = { name: 'Test User', job: 'Test Job' };
      const errorResponse = new Error('Test error');
      mockUsersService.createUser.and.returnValue(Promise.reject(errorResponse));
      spyOn(console, 'error');
      spyOn(window, 'alert');
      
      component.createUserForm.patchValue(userData);

      // Act
      await component.onCreateUser();

      // Assert
      expect(component.isCreating).toBeFalsy();
    });
  });
});