/**
 * Mocks reutilizables siguiendo principios SOLID
 * Dependency Inversion: Abstracciones de dependencias externas
 */

import { Observable, of, throwError } from 'rxjs';
import { User, UsersResponse, CreateUserRequest, CreateUserResponse } from '@feature/users/create-user/shared/services/users/users.service';

/**
 * Mock para LoginService
 */
export class MockLoginService {
  login(credentials: { email: string; password: string }): Promise<{ token: string }> {
    if (credentials.email === 'eve.holt@reqres.in' && credentials.password === 'cityslicka') {
      return Promise.resolve({ token: 'QpwL5tke4Pnpja7X4' });
    }
    return Promise.reject({ error: 'user not found' });
  }
}

/**
 * Mock para UsersService
 */
export class MockUsersService {
  private mockUsers: User[] = [
    {
      id: 1,
      email: 'george.bluth@reqres.in',
      first_name: 'George',
      last_name: 'Bluth',
      avatar: 'https://reqres.in/img/faces/1-image.jpg'
    },
    {
      id: 2,
      email: 'janet.weaver@reqres.in',
      first_name: 'Janet',
      last_name: 'Weaver',
      avatar: 'https://reqres.in/img/faces/2-image.jpg'
    }
  ];

  getUsers(): Promise<UsersResponse> {
    return Promise.resolve({
      page: 1,
      per_page: 6,
      total: 12,
      total_pages: 2,
      data: this.mockUsers
    });
  }

  createUser(userData: CreateUserRequest): Promise<CreateUserResponse> {
    return Promise.resolve({
      name: userData.name,
      job: userData.job,
      id: '123',
      createdAt: new Date().toISOString()
    });
  }

  deleteUserForIndex(index: number): Promise<any> {
    return Promise.resolve({});
  }
}

/**
 * Mock para Router
 */
export class MockRouter {
  navigateByUrl = jasmine.createSpy('navigateByUrl');
}

/**
 * Mock para HttpClient
 */
export class MockHttpClient {
  get = jasmine.createSpy('get').and.returnValue(of({}));
  post = jasmine.createSpy('post').and.returnValue(of({}));
  delete = jasmine.createSpy('delete').and.returnValue(of({}));
}

/**
 * Factory para crear mocks configurables
 */
export class MockFactory {
  static createLoginServiceMock(overrides?: Partial<MockLoginService>): MockLoginService {
    const mock = new MockLoginService();
    return Object.assign(mock, overrides);
  }

  static createUsersServiceMock(overrides?: Partial<MockUsersService>): MockUsersService {
    const mock = new MockUsersService();
    return Object.assign(mock, overrides);
  }

  static createRouterMock(): MockRouter {
    return new MockRouter();
  }
}