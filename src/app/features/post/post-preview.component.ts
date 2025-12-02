import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-post-preview',
  templateUrl: './post-preview.component.html',
  styleUrls: ['./post-preview.component.css'],
  standalone: true,
  imports: [CommonModule, NavbarComponent]
})
export class PostPreviewComponent {
  preview: any;

  constructor(private router: Router, private post: PostService) {
    const raw = sessionStorage.getItem('rentPreview');
    if (raw) this.preview = JSON.parse(raw);
  }

  submit() {
    if (!this.preview) return;
    this.post.addNewPost(this.preview).subscribe(p => {
      sessionStorage.removeItem('rentPreview');
      this.router.navigate(['/post', p.id]);
    });
  }

  edit() { this.router.navigate(['/create']); }
}
