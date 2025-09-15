/**
 * Pruebas unitarias para ListUsersComponent
 * Ubicación centralizada siguiendo principios SOLID
 * Patrón AAA: Arrange, Act, Assert
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ListUsersComponent } from '../../../app/feature/users/list-users/list-users.component';
import { UsersService } from '../../../app/feature/users/create-user/shared/services/users/users.service';
import { FilterUserByNamePipe } from '../../../app/shared/pipes/filter-user-by-name/filter-user-by-name.pipe';
import { UsersMockService } from '../../../../hacker-rank/test/data/users-mock.service';

describe('ListUsersComponent - Unit Tests', () => {
  let component: ListUsersComponent;
  let fixture: ComponentFixture<ListUsersComponent>;
  let mockUsersService: jasmine.SpyObj<UsersService>;
  let usersMockService: UsersMockService;

  beforeEach(async () => {
    // Arrange - Setup común
    const usersServiceSpy = jasmine.createSpyObj('UsersService', ['getUsers', 'deleteUserForIndex']);

    await TestBed.configureTestingModule({
      declarations: [ListUsersComponent, FilterUserByNamePipe],
      imports: [FormsModule],
      providers: [
        { provide: UsersService, useValue: usersServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListUsersComponent);
    component = fixture.componentInstance;
    mockUsersService = TestBed.inject(UsersService) as jasmine.SpyObj<UsersService>;
    usersMockService = new UsersMockService();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with empty users list', () => {
      // Assert
      expect(component.users).toEqual([]);
    });

    it('should initialize search term as empty', () => {
      // Assert
      expect(component.searchTerm).toBe('');
    });

    it('should call getUsers on init', async () => {
      // Arrange
      const mockResponse = { data: [], total: 0, page: 1, per_page: 6, total_pages: 0 };
      mockUsersService.getUsers.and.returnValue(Promise.resolve(mockResponse));

      // Act
      await component.ngOnInit();

      // Assert
      expect(mockUsersService.getUsers).toHaveBeenCalled();
    });
  });

  describe('Load Users', () => {
    it('should load users successfully', async () => {
      // Arrange
      const mockUsers = [
        { id: 1, email: 'test1@test.com', first_name: 'John', last_name: 'Doe', avatar: 'avatar1.jpg' },
        { id: 2, email: 'test2@test.com', first_name: 'Jane', last_name: 'Smith', avatar: 'avatar2.jpg' }
      ];
      const mockResponse = { data: mockUsers, total: 2, page: 1, per_page: 6, total_pages: 1 };
      mockUsersService.getUsers.and.returnValue(Promise.resolve(mockResponse));

      // Act
      await component.ngOnInit();

      // Assert
      expect(component.users).toEqual(mockUsers);
    });

    it('should handle errors during user loading', async () => {
      // Arrange
      const error = new Error('Failed to load users');
      mockUsersService.getUsers.and.returnValue(Promise.reject(error));
      spyOn(console, 'error');

      // Act
      await component.ngOnInit();

      // Assert
      expect(console.error).toHaveBeenCalledWith('Error loading users:', error);
    });
  });

  describe('Delete User', () => {
    it('should delete user successfully', async () => {
      // Arrange
      const mockUsers = [
        { id: 1, email: 'test1@test.com', first_name: 'John', last_name: 'Doe', avatar: 'avatar1.jpg' },
        { id: 2, email: 'test2@test.com', first_name: 'Jane', last_name: 'Smith', avatar: 'avatar2.jpg' }
      ];
      component.users = [...mockUsers];
      mockUsersService.deleteUserForIndex.and.returnValue(Promise.resolve());
      spyOn(window, 'alert');

      // Act
      await component.deleteUser(0);

      // Assert
      expect(mockUsersService.deleteUserForIndex).toHaveBeenCalledWith(0);
      expect(component.users.length).toBe(1);
      expect(component.users[0].id).toBe(2);
      expect(window.alert).toHaveBeenCalledWith('User John deleted successfully');
    });

    it('should handle delete errors gracefully', async () => {
      // Arrange
      const mockUsers = [
        { id: 1, email: 'test1@test.com', first_name: 'John', last_name: 'Doe', avatar: 'avatar1.jpg' }
      ];
      component.users = [...mockUsers];
      const error = new Error('Delete failed');
      mockUsersService.deleteUserForIndex.and.returnValue(Promise.reject(error));
      spyOn(console, 'error');

      // Act
      await component.deleteUser(0);

      // Assert
      expect(console.error).toHaveBeenCalledWith('Error deleting user:', error);
    });

    it('should handle delete of non-existent user index', async () => {
      // Arrange
      const mockUsers = [
        { id: 1, email: 'test1@test.com', first_name: 'John', last_name: 'Doe', avatar: 'avatar1.jpg' }
      ];
      component.users = [...mockUsers];
      mockUsersService.deleteUserForIndex.and.returnValue(Promise.resolve());

      // Act & Assert - Should not throw error
      try {
        await component.deleteUser(999);
        expect(true).toBeTruthy(); // Test passes if no error is thrown
      } catch (error) {
        fail('Should not throw error for non-existent index');
      }
    });
  });

  describe('Image Error Handling', () => {
    it('should handle image loading errors', () => {
      // Arrange
      const mockEvent = {
        target: {
          src: '',
          classList: {
            add: jasmine.createSpy('add')
          }
        }
      };

      // Act
      component.onImageError(mockEvent);

      // Assert
      expect(mockEvent.target.src).toContain('data:image/svg+xml;base64');
      expect(mockEvent.target.classList.add).toHaveBeenCalledWith('fallback-avatar');
    });

    it('should set fallback avatar correctly', () => {
      // Arrange
      const mockEvent = {
        target: {
          src: 'broken-image.jpg',
          classList: {
            add: jasmine.createSpy('add')
          }
        }
      };

      // Act
      component.onImageError(mockEvent);

      // Assert
      expect(mockEvent.target.src).not.toBe('broken-image.jpg');
      expect(mockEvent.target.src).toBeTruthy();
    });
  });

  describe('Search Functionality', () => {
    it('should update search term', () => {
      // Arrange
      const searchTerm = 'John';

      // Act
      component.searchTerm = searchTerm;

      // Assert
      expect(component.searchTerm).toBe(searchTerm);
    });

    it('should handle empty search term', () => {
      // Arrange
      component.searchTerm = 'previous search';

      // Act
      component.searchTerm = '';

      // Assert
      expect(component.searchTerm).toBe('');
    });

    it('should handle search with special characters', () => {
      // Arrange
      const specialSearch = 'José María @#$%';

      // Act
      component.searchTerm = specialSearch;

      // Assert
      expect(component.searchTerm).toBe(specialSearch);
    });
  });

  describe('Integration with Mock Service', () => {
    it('should be compatible with mock users service', async () => {
      // Arrange
      expect(usersMockService).toBeDefined();

      // Act
      const mockResponse = await usersMockService.getUsers();

      // Assert
      expect(mockResponse).toBeDefined();
      expect(mockResponse.data).toBeDefined();
      expect(Array.isArray(mockResponse.data)).toBeTruthy();
      expect(mockResponse.total).toBeDefined();
      expect(typeof mockResponse.total).toBe('number');
    });
  });

  describe('Edge Cases', () => {
    it('should handle large user lists', async () => {
      // Arrange
      const largeUserList = Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        email: `user${i}@test.com`,
        first_name: `User${i}`,
        last_name: `Test${i}`,
        avatar: `avatar${i}.jpg`
      }));
      const mockResponse = { 
        data: largeUserList, 
        total: 1000, 
        page: 1, 
        per_page: 1000, 
        total_pages: 1 
      };
      mockUsersService.getUsers.and.returnValue(Promise.resolve(mockResponse));

      // Act
      await component.ngOnInit();

      // Assert
      expect(component.users.length).toBe(1000);
    });

    it('should handle empty response gracefully', async () => {
      // Arrange
      const emptyResponse = { data: [], total: 0, page: 1, per_page: 6, total_pages: 0 };
      mockUsersService.getUsers.and.returnValue(Promise.resolve(emptyResponse));

      // Act
      await component.ngOnInit();

      // Assert
      expect(component.users).toEqual([]);
    });

    it('should handle users with missing data', () => {
      // Arrange
      const incompleteUsers = [
        { id: 1, email: 'test@test.com', first_name: '', last_name: 'Doe', avatar: '' },
        { id: 2, email: 'test2@test.com', first_name: 'Jane', last_name: '', avatar: 'avatar.jpg' }
      ];

      // Act
      component.users = incompleteUsers;

      // Assert
      expect(component.users).toEqual(incompleteUsers);
      expect(component.users.length).toBe(2);
    });
  });

  describe('Performance', () => {
    it('should handle rapid search updates', () => {
      // Arrange & Act
      for (let i = 0; i < 100; i++) {
        component.searchTerm = `search${i}`;
      }

      // Assert
      expect(component.searchTerm).toBe('search99');
    });

    it('should handle rapid delete operations', async () => {
      // Arrange
      const mockUsers = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        email: `user${i}@test.com`,
        first_name: `User${i}`,
        last_name: `Test${i}`,
        avatar: `avatar${i}.jpg`
      }));
      component.users = [...mockUsers];
      mockUsersService.deleteUserForIndex.and.returnValue(Promise.resolve());
      spyOn(window, 'alert');

      // Act
      await component.deleteUser(0);
      await component.deleteUser(0);
      await component.deleteUser(0);

      // Assert
      expect(component.users.length).toBe(7);
    });
  });

  describe('Component Lifecycle', () => {
    it('should load users when component initializes', async () => {
      // Arrange
      const mockResponse = { data: [], total: 0, page: 1, per_page: 6, total_pages: 0 };
      mockUsersService.getUsers.and.returnValue(Promise.resolve(mockResponse));

      // Act
      await component.ngOnInit();

      // Assert
      expect(mockUsersService.getUsers).toHaveBeenCalled();
    });

    it('should handle component destruction gracefully', () => {
      // Arrange
      component.users = [
        { id: 1, email: 'test@test.com', first_name: 'John', last_name: 'Doe', avatar: 'avatar.jpg' }
      ];

      // Act & Assert - Should not throw error
      expect(() => {
        component.users = [];
        fixture.destroy();
      }).not.toThrow();
    });
  });
});