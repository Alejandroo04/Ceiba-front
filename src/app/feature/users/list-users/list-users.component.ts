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

  public onImageError(event: any): void {
    // Fallback para avatares que no cargan
    event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNGM0Y0RjYiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSI4IiB5PSI4Ij4KPHBhdGggZD0iTTEyIDEyQzE0LjIwOTEgMTIgMTYgMTAuMjA5MSAxNiA4QzE2IDUuNzkwODYgMTQuMjA5MSA0IDEyIDRDOS43OTA4NiA0IDggNS43OTA4NiA4IDhDOCAxMC4yMDkxIDkuNzkwODYgMTIgMTIgMTJaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik0xMiAxNEM5LjM0IDEzLjk5IDcuMSAxNS42NCA2LjgzIDIwSDEzLjE3QzEyLjkgMTUuNjQgMTIuNjYgMTQgMTIgMTRaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo8L3N2Zz4K';
    event.target.classList.add('fallback-avatar');
  }

}
