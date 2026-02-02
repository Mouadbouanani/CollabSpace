import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { TaskService } from '../../../core/services/task.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Task } from '../../../shared/models/task';
import { User } from '../../../shared/models/user';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-detail',
  templateUrl: './task-detail.component.html',
  styleUrls: ['./task-detail.component.scss']
})
export class TaskDetailComponent implements OnInit, AfterViewInit {
  tasks: Task[] = [];
  dataSource = new MatTableDataSource<Task>();
  loading = true;
  displayedColumns: string[] = ['title', 'description', 'assignedTo', 'status', 'createdAt', 'actions'];
  usersMap: Map<number, User> = new Map();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private taskService: TaskService,
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadTasks(): void {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) return;

    this.loading = true;
    this.taskService.getTasksAssignedToUser(currentUser.id).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.dataSource.data = tasks;

        // Load users to map user IDs to names
        this.loadUsersForTasks(tasks);
      },
      error: (error) => {
        this.snackBar.open('Erreur lors du chargement des tâches', 'Fermer', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  loadUsersForTasks(tasks: Task[]): void {
    // Get unique user IDs from assignedTo field
    const userIds = Array.from(new Set(
      tasks
        .map(task => task.assignedTo)
        .filter((id): id is number => id !== undefined && id !== null)
    ));

    if (userIds.length === 0) {
      this.loading = false;
      return;
    }

    // Load all users and create a map
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.usersMap = new Map(users.map(user => [user.id, user]));
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des utilisateurs', error);
        this.snackBar.open('Erreur lors du chargement des utilisateurs', 'Fermer', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  deleteTask(task: Task): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la tâche "${task.title}" ?`)) {
      this.taskService.deleteTask(task.id).subscribe({
        next: () => {
          this.snackBar.open('Tâche supprimée avec succès', 'Fermer', { duration: 3000 });
          this.loadTasks();
        },
        error: (error) => {
          this.snackBar.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 });
        }
      });
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'TODO': return 'À faire';
      case 'IN_PROGRESS': return 'En cours';
      case 'DONE': return 'Terminé';
      default: return status;
    }
  }

  getStatusColor(status: string): 'primary' | 'accent' | 'warn' {
    switch (status) {
      case 'TODO': return 'primary';
      case 'IN_PROGRESS': return 'accent';
      case 'DONE': return 'warn';
      default: return 'primary';
    }
  }

  openEditDialog(task?: Task): void {
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) {
      this.snackBar.open('Vous devez être connecté pour créer une tâche', 'Fermer', { duration: 3000 });
      return;
    }

    const dialogRef = this.dialog.open(TaskFormComponent, {
      width: '600px',
      data: task ? { mode: 'edit', task } : { mode: 'create', projectId: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTasks();
      }
    });
  }

  getUserName(userId: number | undefined): string {
    if (!userId) {
      return 'Non assigné';
    }
    const user = this.usersMap.get(userId);
    return user ? `${user.fullName || user.username} (${user.email})` : `Utilisateur #${userId}`;
  }
}
