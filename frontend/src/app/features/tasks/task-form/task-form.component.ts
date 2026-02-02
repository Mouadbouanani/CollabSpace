import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../shared/models/task';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../shared/models/user';
import { FormControl } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { map, startWith, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit, OnDestroy {
  taskForm!: FormGroup;
  loading = false;
  mode: 'create' | 'edit';
  task?: Task;
  projectId?: number;
  users: User[] = [];
  filteredUsers!: Observable<User[]>;
  userCtrl = new FormControl();

  statuses = [
    { value: 'TODO', label: 'À faire' },
    { value: 'IN_PROGRESS', label: 'En cours' },
    { value: 'DONE', label: 'Terminé' }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private userService: UserService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<TaskFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.mode = data.mode;
    this.task = data.task;
    this.projectId = data.projectId;
  }

  ngOnInit(): void {
    this.taskForm = this.fb.group({
      title: [this.task?.title || '', Validators.required],
      description: [this.task?.description || '', Validators.required],
      status: [this.task?.status || 'TODO', Validators.required],
      assignedTo: [this.task?.assignedTo || null]
    });

    // Load all users for assignment
    this.loadUsers();

    // Set up filtering for the user autocomplete
    this.filteredUsers = this.userCtrl.valueChanges.pipe(
      startWith<string | User>(''),
      map(value => typeof value === 'string' ? value : value?.fullName || value?.username || ''),
      map(name => this._filterUsers(name || ''))
    );

    // Initialize the user control with the current assigned user after users are loaded
    const assignedUserId = this.task?.assignedTo;
    if (assignedUserId) {
      // Wait for users to be loaded before setting the value
      setTimeout(() => {
        const assignedUser = this.users.find(u => u.id === assignedUserId);
        if (assignedUser) {
          this.userCtrl.setValue(assignedUser);
        }
      }, 0);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.userService.getAllUsers().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (users) => {
        this.users = users;

        // If editing a task, set the assigned user in the control
        const assignedUserId = this.task?.assignedTo;
        if (assignedUserId) {
          const assignedUser = this.users.find(u => u.id === assignedUserId);
          if (assignedUser) {
            this.userCtrl.setValue(assignedUser);
            // Also update the form value
            this.taskForm.patchValue({ assignedTo: assignedUser.id });
          }
        }
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.snackBar.open('Erreur lors du chargement des utilisateurs', 'Fermer', { duration: 3000 });
      }
    });
  }

  private _filterUsers(value: string): User[] {
    const filterValue = value.toLowerCase();
    return this.users.filter(user =>
      user.fullName?.toLowerCase().includes(filterValue) ||
      user.username?.toLowerCase().includes(filterValue) ||
      user.email?.toLowerCase().includes(filterValue)
    );
  }

  displayUser(user: User | string | null): string {
    if (!user) {
      return '';
    }

    if (typeof user === 'string') {
      return user;
    }

    return user ? `${user.fullName || user.username} (${user.email})` : '';
  }

  onUserSelected(selectedUser: User | null): void {
    if (selectedUser) {
      this.taskForm.patchValue({ assignedTo: selectedUser.id });
    } else {
      this.taskForm.patchValue({ assignedTo: null });
    }
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      return;
    }

    this.loading = true;
    const formValue = this.taskForm.value;

    if (this.mode === 'create') {
      const createRequest = {
        ...formValue,
        projectId: this.projectId
      };

      this.taskService.createTask(createRequest).subscribe({
        next: (task) => {
          this.snackBar.open('Tâche créée avec succès', 'Fermer', { duration: 3000 });
          this.dialogRef.close(task);
        },
        error: (error) => {
          this.snackBar.open('Erreur lors de la création', 'Fermer', { duration: 3000 });
          this.loading = false;
        }
      });
    } else {
      this.taskService.updateTask(this.task!.id, formValue).subscribe({
        next: (task) => {
          this.snackBar.open('Tâche modifiée avec succès', 'Fermer', { duration: 3000 });
          this.dialogRef.close(task);
        },
        error: (error) => {
          this.snackBar.open('Erreur lors de la modification', 'Fermer', { duration: 3000 });
          this.loading = false;
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
