import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { MessageService } from '../../../core/services/message.service';
import { UserService } from '../../../core/services/user.service';
import { Project, ProjectMember } from '../../../shared/models/project';
import { Task } from '../../../shared/models/task';
import { Message } from '../../../shared/models/message';
import { User } from '../../../shared/models/user';

@Component({
  selector: 'app-project-detail',
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss']
})
export class ProjectDetailComponent implements OnInit {
  project: Project | null = null;
  members: ProjectMember[] = [];
  tasks: Task[] = [];
  messages: Message[] = [];
  usersMap: Map<number, User> = new Map();
  loading = true;
  activeTab = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private taskService: TaskService,
    private messageService: MessageService,
    private userService: UserService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const projectId = Number(this.route.snapshot.paramMap.get('id'));
    if (projectId) {
      this.loadProjectDetails(projectId);
    }
  }

  loadProjectDetails(projectId: number): void {
    this.loading = true;

    // Charger le projet
    this.projectService.getProjectById(projectId).subscribe({
      next: (project) => {
        this.project = project;
      },
      error: (error) => {
        this.snackBar.open('Erreur lors du chargement du projet', 'Fermer', { duration: 3000 });
        this.router.navigate(['/projects']);
      }
    });

    // Charger les membres
    this.projectService.getProjectMembers(projectId).subscribe({
      next: (members) => {
        this.members = members;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des membres', error);
      }
    });

    // Charger les tâches
    this.taskService.getTasksByProject(projectId).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des tâches', error);
      }
    });

    // Charger les messages
    this.messageService.getMessagesByProject(projectId).subscribe({
      next: (messages) => {
        this.messages = messages;

        // Load users to map user IDs to names
        this.loadUsersForProject();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des messages', error);
        this.loadUsersForProject(); // Still try to load users even if messages fail
      }
    });
  }

  loadUsersForProject(): void {
    // Collect all user IDs from members and messages
    const userIds = new Set<number>();

    // Add member user IDs
    this.members.forEach(member => userIds.add(member.userId));

    // Add message user IDs
    this.messages.forEach(message => userIds.add(message.userId));

    if (userIds.size === 0) {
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

  getTasksByStatus(status: string): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  goBack(): void {
    this.router.navigate(['/projects']);
  }

  addMemberToProject(userIdStr: string): void {
    const userId = parseInt(userIdStr, 10);
    if (isNaN(userId)) {
      this.snackBar.open('Veuillez entrer un ID utilisateur valide', 'Fermer', { duration: 3000 });
      return;
    }

    if (!this.project) {
      return;
    }

    this.projectService.addMemberToProject(this.project.id, userId).subscribe({
      next: (member) => {
        this.members.push(member);
        this.snackBar.open('Membre ajouté avec succès', 'Fermer', { duration: 3000 });
      },
      error: (error) => {
        console.error('Erreur lors de l\'ajout du membre', error);
        this.snackBar.open('Erreur lors de l\'ajout du membre', 'Fermer', { duration: 3000 });
      }
    });
  }

  formatDate(dateValue: string | Date): string {
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getUserName(userId: number): string {
    const user = this.usersMap.get(userId);
    return user ? `${user.fullName || user.username} (${user.email})` : `Utilisateur #${userId}`;
  }
}
