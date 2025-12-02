import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { Post } from '../../core/models/post.model';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-post-details',
  templateUrl: './post-details.component.html',
  styleUrls: ['./post-details.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavbarComponent]
})
export class PostDetailsComponent implements OnInit {
  post?: Post;
  id = '';
  commentForm: FormGroup;
  replyForms: { [key: string]: FormGroup } = {};
  currentUserId = '';
  currentUserName = '';
  mainImageIndex = 0;
  expandedReplies: { [key: string]: boolean } = {};

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postService: PostService,
    private fb: FormBuilder,
    private auth: AuthService
  ) {
    this.commentForm = this.fb.group({ text: ['', Validators.required] });
    this.auth.getCurrentUser().subscribe(u => { this.currentUserId = u ? u.id : ''; this.currentUserName = u ? u.name : ''; });
  }

  ngOnInit() {
    this.id = this.route.snapshot.params['id'];
    this.load();
  }

  load(){ 
    this.postService.getPostById(this.id).subscribe(p => {
      this.post = p;
      if (this.post?.comments) {
        this.post.comments.forEach(c => {
          this.replyForms[c.id] = this.fb.group({ text: ['', Validators.required] });
        });
      }
    });
  }

  setMainImage(index: number) {
    this.mainImageIndex = index;
  }

  isOwner(): boolean {
    return this.post?.ownerId === this.currentUserId;
  }

  editPost() {
    this.router.navigate(['/edit', this.id]);
  }

  submitComment() {
    if (this.commentForm.invalid) return;
    const text = this.commentForm.value.text;
    this.postService.addComment(this.id, { text, userId: this.currentUserId, userName: this.currentUserName })
      .subscribe(()=> { this.commentForm.reset(); this.load(); });
  }

  toggleReplies(commentId: string) {
    this.expandedReplies[commentId] = !this.expandedReplies[commentId];
  }

  submitReply(commentId: string) {
    const form = this.replyForms[commentId];
    if (!form || form.invalid) return;
    const text = form.value.text;
    this.postService.addReply(this.id, commentId, { text, userId: this.currentUserId, userName: this.currentUserName })
      .subscribe(() => { form.reset(); this.load(); });
  }

  canReply(): boolean {
    return !!this.currentUserId && this.isOwner();
  }

  deletePost() {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return;
    }
    this.postService.deletePost(this.id).subscribe(success => {
      if (success) {
        alert('Property deleted successfully');
        this.router.navigate(['/']);
      } else {
        alert('Failed to delete property');
      }
    });
  }
}

