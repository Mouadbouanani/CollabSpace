import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TaskService } from '../../../core/services/task.service';
import { UserService } from '../../../core/services/user.service';
import { Task } from '../../../shared/models/task';
import { User } from '../../../shared/models/user';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-board',
  templateUrl: './task-board.component.html',
  styleUrls: ['./task-board.component.scss']
})
export class TaskBoardComponent implements OnInit {
  projectId!: number;
  todoTasks: Task[] = [];
  inProgressTasks: Task[] = [];
  doneTasks: Task[] = [];
  loading = true;
  usersMap: Map<number, User> = new Map();

  constructor(
    private route: ActivatedRoute,
    private taskService: TaskService,
    private userService: UserService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.projectId = Number(this.route.snapshot.queryParamMap.get('projectId'));
    if (this.projectId) {
      this.loadTasks();
    }
  }

  loadTasks(): void {
    this.loading = true;

    // First load tasks
    this.taskService.getTasksByProject(this.projectId).subscribe({
      next: (tasks) => {
        this.todoTasks = tasks.filter(t => t.status === 'TODO');
        this.inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
        this.doneTasks = tasks.filter(t => t.status === 'DONE');

        // Then load users to map user IDs to names
        this.loadUsersForTasks([...this.todoTasks, ...this.inProgressTasks, ...this.doneTasks]);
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

  drop(event: CdkDragDrop<Task[]>, newStatus: string): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      const task = event.container.data[event.currentIndex];
      this.updateTaskStatus(task, newStatus);
    }
  }

  updateTaskStatus(task: Task, newStatus: string): void {
    this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
      next: () => {
        this.snackBar.open('Statut de la tâche mis à jour', 'Fermer', { duration: 2000 });
      },
      error: (error) => {
        this.snackBar.open('Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
        this.loadTasks(); // Recharger en cas d'erreur
      }
    });
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(TaskFormComponent, {
      width: '600px',
      data: { mode: 'create', projectId: this.projectId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTasks();
      }
    });
  }

  openEditDialog(task: Task): void {
    const dialogRef = this.dialog.open(TaskFormComponent, {
      width: '600px',
      data: { mode: 'edit', task }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTasks();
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

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  getUserName(userId: number | undefined): string {
    if (!userId) {
      return 'Non assigné';
    }
    const user = this.usersMap.get(userId);
    return user ? `${user.fullName || user.username} (${user.email})` : `Utilisateur #${userId}`;
  }
}
