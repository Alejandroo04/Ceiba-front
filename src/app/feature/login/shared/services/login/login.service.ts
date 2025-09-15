import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private readonly baseUrl = 'https://reqres.in/api';

  constructor(private readonly http: HttpClient) {}

  /**
  * El nombre de este metodo no debería ser cambiado, pero de ser necesario podrías cambiar la firma
   * */
  public async login(credentials: { email: string; password: string }): Promise<{ token: string }> {
    return await this.http.post<{ token: string }>(`${this.baseUrl}/login`, credentials).toPromise();
  }
}
