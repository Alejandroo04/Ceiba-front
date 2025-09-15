import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string;
}

export interface UsersResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  data: User[];
}

export interface CreateUserRequest {
  name: string;
  job: string;
}

export interface CreateUserResponse {
  name: string;
  job: string;
  id: string;
  createdAt: string;
}

/**
 * El nombre de las clases o métodos no se pueden cambiar
 * */
@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly baseUrl = 'https://reqres.in/api';

  constructor(private readonly http: HttpClient) {}
  
  async getUsers(): Promise<UsersResponse> {
    return await this.http.get<UsersResponse>(`${this.baseUrl}/users`).toPromise();
  }

  async createUser(userData: CreateUserRequest): Promise<CreateUserResponse> {
    return await this.http.post<CreateUserResponse>(`${this.baseUrl}/users`, userData).toPromise();
  }

  async deleteUserForIndex(index: number): Promise<any> {
    // En reqres.in, el delete siempre retorna status 204, usamos el id + 1 como en mock
    const userId = index + 1;
    return await this.http.delete(`${this.baseUrl}/users/${userId}`).toPromise();
  }
}
