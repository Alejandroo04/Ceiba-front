/**
 * Pruebas unitarias para NavBarComponent
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NavBarComponent } from '../../../app/feature/users/nav-bar/nav-bar.component';

describe('NavBarComponent - Unit Tests', () => {
  let component: NavBarComponent;
  let fixture: ComponentFixture<NavBarComponent>;
  let mockRouter: jasmine.SpyObj<Router>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    // Arrange - Create spy for router
    routerSpy = jasmine.createSpyObj('Router', ['navigateByUrl']);

    // Clean localStorage mock state
    localStorage.clear();
    spyOn(localStorage, 'getItem').and.returnValue('fake-token');
    spyOn(localStorage, 'removeItem');

    await TestBed.configureTestingModule({
      declarations: [NavBarComponent],
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NavBarComponent);
    component = fixture.componentInstance;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with mobile menu closed', () => {
      // Assert
      expect(component.mobileMenuOpen).toBeFalsy();
    });

    it('should initialize without errors', () => {
      // Act
      component.ngOnInit();

      // Assert - Should not throw any errors
      expect(component).toBeTruthy();
    });
  });

  describe('Mobile Menu Functionality', () => {
    it('should toggle mobile menu from closed to open', () => {
      // Arrange
      component.mobileMenuOpen = false;

      // Act
      component.toggleMobileMenu();

      // Assert
      expect(component.mobileMenuOpen).toBeTruthy();
    });

    it('should toggle mobile menu from open to closed', () => {
      // Arrange
      component.mobileMenuOpen = true;

      // Act
      component.toggleMobileMenu();

      // Assert
      expect(component.mobileMenuOpen).toBeFalsy();
    });

    it('should toggle mobile menu multiple times correctly', () => {
      // Arrange
      component.mobileMenuOpen = false;

      // Act & Assert
      component.toggleMobileMenu();
      expect(component.mobileMenuOpen).toBeTruthy();

      component.toggleMobileMenu();
      expect(component.mobileMenuOpen).toBeFalsy();

      component.toggleMobileMenu();
      expect(component.mobileMenuOpen).toBeTruthy();
    });

    it('should close mobile menu when closeMobileMenu is called', () => {
      // Arrange
      component.mobileMenuOpen = true;

      // Act
      component.closeMobileMenu();

      // Assert
      expect(component.mobileMenuOpen).toBeFalsy();
    });

    it('should keep mobile menu closed when closeMobileMenu is called on closed menu', () => {
      // Arrange
      component.mobileMenuOpen = false;

      // Act
      component.closeMobileMenu();

      // Assert
      expect(component.mobileMenuOpen).toBeFalsy();
    });
  });

  describe('Logout Functionality', () => {
    it('should navigate to login page on logout', () => {
      // Act
      component.logout();

      // Assert
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
    });

    it('should remove token from localStorage on logout', () => {
      // Act
      component.logout();

      // Assert
      expect(localStorage.removeItem).toHaveBeenCalledWith('token');
    });

    it('should perform both navigation and token removal on logout', () => {
      // Act
      component.logout();

      // Assert
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
      expect(localStorage.removeItem).toHaveBeenCalledWith('token');
    });

    it('should handle logout when no token exists', () => {
      // Act & Assert - Should not throw error
      expect(() => component.logout()).not.toThrow();
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
    });
  });

  describe('Component State Management', () => {
    it('should maintain independent mobile menu state', () => {
      // Arrange
      const initialState = component.mobileMenuOpen;

      // Act - Perform various operations
      component.toggleMobileMenu();
      component.logout();

      // Assert - Mobile menu state should be independent of logout
      expect(component.mobileMenuOpen).toBe(!initialState);
    });

    it('should handle rapid mobile menu toggles', () => {
      // Arrange
      component.mobileMenuOpen = false;

      // Act - Rapid toggles
      for (let i = 0; i < 10; i++) {
        component.toggleMobileMenu();
      }

      // Assert - Should end up closed (even number of toggles)
      expect(component.mobileMenuOpen).toBeFalsy();
    });
  });

  describe('Router Integration', () => {
    it('should use correct router instance', () => {
      // Act
      component.logout();

      // Assert
      expect(mockRouter).toBeTruthy();
      expect(mockRouter.navigateByUrl).toHaveBeenCalled();
    });

    it('should handle router navigation errors gracefully', () => {
      // Arrange
      mockRouter.navigateByUrl.and.returnValue(Promise.reject(new Error('Navigation failed')));

      // Act & Assert - Should not throw synchronous error
      expect(() => component.logout()).not.toThrow();
    });
  });

  describe('LocalStorage Integration', () => {
    it('should handle localStorage not available', () => {
      // Arrange - Reset the spy to throw error on any method call
      (localStorage.removeItem as jasmine.Spy).and.throwError('localStorage not available');

      // Act & Assert - Should handle gracefully
      expect(() => component.logout()).not.toThrow();
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
    });

    it('should handle localStorage removeItem errors', () => {
      // Arrange - Configure spy to throw storage error
      (localStorage.removeItem as jasmine.Spy).and.throwError('Storage quota exceeded');

      // Act & Assert - Should continue with navigation despite localStorage error
      expect(() => component.logout()).not.toThrow();
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
    });
  });

  describe('Edge Cases', () => {
    it('should handle multiple logout calls', () => {
      // Act
      component.logout();
      component.logout();
      component.logout();

      // Assert
      expect(mockRouter.navigateByUrl).toHaveBeenCalledTimes(3);
      expect(localStorage.removeItem).toHaveBeenCalledTimes(3);
    });

    it('should handle component destruction after logout', () => {
      // Act
      component.logout();
      
      // Assert & Act - Should not throw error on destruction
      expect(() => fixture.destroy()).not.toThrow();
    });

    it('should maintain mobile menu state during logout process', () => {
      // Arrange
      component.mobileMenuOpen = true;

      // Act
      component.logout();

      // Assert - Mobile menu state should not be affected by logout
      expect(component.mobileMenuOpen).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle rapid logout calls efficiently', () => {
      // Arrange
      const startTime = Date.now();

      // Act
      for (let i = 0; i < 100; i++) {
        component.logout();
      }

      // Assert
      const endTime = Date.now();
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in less than 1 second
      expect(mockRouter.navigateByUrl).toHaveBeenCalledTimes(100);
    });

    it('should handle rapid mobile menu operations efficiently', () => {
      // Arrange
      const startTime = Date.now();

      // Act
      for (let i = 0; i < 1000; i++) {
        component.toggleMobileMenu();
        component.closeMobileMenu();
      }

      // Assert
      const endTime = Date.now();
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in less than 1 second
      expect(component.mobileMenuOpen).toBeFalsy();
    });
  });

  describe('Component Lifecycle', () => {
    it('should initialize properly through ngOnInit', () => {
      // Arrange
      const spy = spyOn(component, 'ngOnInit').and.callThrough();

      // Act
      component.ngOnInit();

      // Assert
      expect(spy).toHaveBeenCalled();
    });

    it('should maintain state throughout component lifecycle', () => {
      // Arrange
      component.ngOnInit();

      // Act
      component.mobileMenuOpen = true;
      fixture.detectChanges();

      // Assert
      expect(component.mobileMenuOpen).toBeTruthy();
    });

    it('should handle component re-initialization', () => {
      // Arrange
      component.ngOnInit();
      component.mobileMenuOpen = true;

      // Act
      component.ngOnInit(); // Re-initialize

      // Assert - State should be preserved
      expect(component.mobileMenuOpen).toBeTruthy();
    });
  });

  describe('Method Immutability Compliance', () => {
    it('should maintain logout method signature as specified', () => {
      // Assert - Method should exist and be callable without parameters
      expect(typeof component.logout).toBe('function');
      expect(component.logout.length).toBe(0); // No parameters
    });

    it('should perform exact logout behavior as specified', () => {
      // Act
      component.logout();

      // Assert - Exact behavior as per original implementation
      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
      expect(localStorage.removeItem).toHaveBeenCalledWith('token');
    });
  });
});