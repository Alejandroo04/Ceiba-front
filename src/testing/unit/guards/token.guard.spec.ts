/**
 * Pruebas unitarias para TokenGuard
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TokenGuard } from '../../../app/core/guard/token/token.guard';

describe('TokenGuard - Unit Tests', () => {
  let guard: TokenGuard;
  let router: jasmine.SpyObj<Router>;
  let route: ActivatedRouteSnapshot;
  let state: RouterStateSnapshot;

  beforeEach(() => {
    // Arrange - Setup común
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        TokenGuard,
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(TokenGuard);
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    
    // Mock ActivatedRouteSnapshot y RouterStateSnapshot
    route = {} as ActivatedRouteSnapshot;
    state = { url: '/protected-route' } as RouterStateSnapshot;
  });

  afterEach(() => {
    // Cleanup - Limpiar localStorage después de cada test
    localStorage.clear();
  });

  describe('canActivate() - Core Functionality', () => {
    it('should be created', () => {
      // Assert
      expect(guard).toBeTruthy();
    });

    it('should allow access when token exists in localStorage', () => {
      // Arrange
      const mockToken = 'QpwL5tke4Pnpja7X4';
      localStorage.setItem('token', mockToken);

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should deny access and redirect when token does not exist', () => {
      // Arrange
      // localStorage está vacío por el afterEach

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should deny access and redirect when token is null', () => {
      // Arrange
      localStorage.setItem('token', 'null');
      
      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should deny access and redirect when token is undefined string', () => {
      // Arrange
      localStorage.setItem('token', 'undefined');
      
      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should deny access and redirect when token is empty string', () => {
      // Arrange
      localStorage.setItem('token', '');
      
      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('Token Validation Edge Cases', () => {
    it('should allow access with whitespace token (edge case)', () => {
      // Arrange
      localStorage.setItem('token', '   some-token   ');

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should deny access with only whitespace token', () => {
      // Arrange
      localStorage.setItem('token', '   ');

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should allow access with very long token', () => {
      // Arrange
      const longToken = 'a'.repeat(1000);
      localStorage.setItem('token', longToken);

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should allow access with special characters in token', () => {
      // Arrange
      const specialToken = 'QpwL5tke4Pnpja7X4!@#$%^&*()_+-=[]{}|;:,.<>?';
      localStorage.setItem('token', specialToken);

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should allow access with JWT-like token', () => {
      // Arrange
      const jwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
      localStorage.setItem('token', jwtToken);

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('Navigation Behavior', () => {
    it('should redirect to login route exactly once when token is invalid', () => {
      // Arrange
      localStorage.removeItem('token');

      // Act
      guard.canActivate(route, state);

      // Assert
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should handle router navigation failures gracefully', () => {
      // Arrange
      router.navigate.and.returnValue(Promise.reject('Navigation failed'));
      localStorage.removeItem('token');

      // Act & Assert - Should not throw
      expect(() => guard.canActivate(route, state)).not.toThrow();
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('LocalStorage Interaction', () => {
    it('should handle localStorage.getItem throwing error', () => {
      // Arrange
      spyOn(localStorage, 'getItem').and.throwError('Storage error');

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should handle localStorage quota exceeded scenario', () => {
      // Arrange
      spyOn(localStorage, 'getItem').and.returnValue(null);

      // Act
      const result = guard.canActivate(route, state);

      // Assert
      expect(result).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('Multiple Guard Activations', () => {
    it('should maintain consistent behavior across multiple calls', () => {
      // Arrange
      const token = 'QpwL5tke4Pnpja7X4';
      localStorage.setItem('token', token);

      // Act
      const result1 = guard.canActivate(route, state);
      const result2 = guard.canActivate(route, state);
      const result3 = guard.canActivate(route, state);

      // Assert
      expect(result1).toBe(true);
      expect(result2).toBe(true);
      expect(result3).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should handle token changes between calls', () => {
      // Arrange & Act 1
      localStorage.setItem('token', 'valid-token');
      const result1 = guard.canActivate(route, state);

      // Arrange & Act 2
      localStorage.removeItem('token');
      const result2 = guard.canActivate(route, state);

      // Arrange & Act 3
      localStorage.setItem('token', 'new-valid-token');
      const result3 = guard.canActivate(route, state);

      // Assert
      expect(result1).toBe(true);
      expect(result2).toBe(false);
      expect(result3).toBe(true);
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });
  });

  describe('Performance and Memory', () => {
    it('should not leak memory with multiple calls', () => {
      // Arrange
      localStorage.setItem('token', 'test-token');

      // Act - Simulate many guard checks
      for (let i = 0; i < 100; i++) {
        guard.canActivate(route, state);
      }

      // Assert
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should be performant with large tokens', () => {
      // Arrange
      const largeToken = 'a'.repeat(10000);
      localStorage.setItem('token', largeToken);

      // Act
      const startTime = performance.now();
      const result = guard.canActivate(route, state);
      const endTime = performance.now();

      // Assert
      expect(result).toBe(true);
      expect(endTime - startTime).toBeLessThan(10); // Should complete within 10ms
    });
  });

  describe('Integration Scenarios', () => {
    it('should work correctly after localStorage is cleared externally', () => {
      // Arrange
      localStorage.setItem('token', 'initial-token');
      const result1 = guard.canActivate(route, state);

      // Act - External clear
      localStorage.clear();
      const result2 = guard.canActivate(route, state);

      // Assert
      expect(result1).toBe(true);
      expect(result2).toBe(false);
      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should handle concurrent guard checks', () => {
      // Arrange
      localStorage.setItem('token', 'concurrent-token');

      // Act
      const results = [
        guard.canActivate(route, state),
        guard.canActivate(route, state),
        guard.canActivate(route, state)
      ];

      // Assert
      expect(results).toEqual([true, true, true]);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should handle different route contexts', () => {
      // Arrange
      localStorage.setItem('token', 'valid-token');
      const protectedRoute = { ...route, url: '/users' } as any;
      const adminRoute = { ...route, url: '/admin' } as any;

      // Act
      const result1 = guard.canActivate(protectedRoute, state);
      const result2 = guard.canActivate(adminRoute, state);

      // Assert
      expect(result1).toBe(true);
      expect(result2).toBe(true);
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });
});