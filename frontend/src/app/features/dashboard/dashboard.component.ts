import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { User } from '../../shared/models/user';
import { Project } from '../../shared/models/project';
import { Task } from '../../shared/models/task';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  currentUser: User | null = null;
  projects: Project[] = [];
  tasks: Task[] = [];
  loading = true;

  stats = {
    totalProjects: 0,
    totalTasks: 0,
    inProgressTasks: 0,
    doneTasks: 0
  };

  activities = [
    {
      title: 'New task assigned',
      desc: 'Design System Update',
      time: '2 hours ago',
      icon: 'assignment',
      color: 'accent'
    },
    {
      title: 'Project created',
      desc: 'CollabSpace v2',
      time: '5 hours ago',
      icon: 'create_new_folder',
      color: 'primary'
    },
    {
      title: 'New message',
      desc: 'Jean: Meeting at 14h?',
      time: 'Yesterday',
      icon: 'chat',
      color: 'gold'
    }
  ];

  constructor(
    private authService: AuthService,
    private projectService: ProjectService,
    private taskService: TaskService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    if (this.currentUser) {
      this.loadDashboard();
    }
  }

  loadDashboard(): void {
    this.loading = true;

    this.projectService.getProjectsByUser(this.currentUser!.id).subscribe({
      next: projects => {
        this.projects = projects;
        this.stats.totalProjects = projects.length;
      }
    });

    this.taskService.getTasksAssignedToUser(this.currentUser!.id).subscribe({
      next: tasks => {
        this.tasks = tasks;
        this.stats.totalTasks = tasks.length;
        this.stats.inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length;
        this.stats.doneTasks = tasks.filter(t => t.status === 'DONE').length;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  navigateToProjects(): void {
    this.router.navigate(['/projects']);
  }
}
