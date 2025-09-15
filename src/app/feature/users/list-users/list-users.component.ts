import { Component, OnInit } from '@angular/core';
import { UsersService, User } from '@feature/users/create-user/shared/services/users/users.service';

@Component({
  selector: 'list-users',
  templateUrl: './list-users.component.html',
  styleUrls: ['./list-users.component.scss'],
})
export class ListUsersComponent implements OnInit {
  public users: User[] = [];
  public searchTerm: string = '';

  constructor(private readonly usersService: UsersService) {}

  async ngOnInit(): Promise<void> {
    await this.loadUsers();
  }

  private async loadUsers(): Promise<void> {
    try {
      const response = await this.usersService.getUsers();
      this.users = response.data;
    } catch (error) {
      console.error('Error loading users:', error);
    }
  }

  public async deleteUser(index: number): Promise<void> {
    try {
      const userToDelete = this.users[index];
      await this.usersService.deleteUserForIndex(index);
      
      // Mostrar alerta con el nombre del usuario eliminado
      alert(`User ${userToDelete.first_name} deleted successfully`);
      
      // Remover el usuario de la lista local
      this.users.splice(index, 1);
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  }

}
