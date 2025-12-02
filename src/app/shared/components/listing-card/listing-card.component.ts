import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Post } from '../../../core/models/post.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-listing-card',
  templateUrl: './listing-card.component.html',
  styleUrls: ['./listing-card.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class ListingCardComponent {
  @Input() data!: Post;
  @Input() currentUserId: string = '';
  @Output() view = new EventEmitter<string>();
  @Output() markFav = new EventEmitter<string>();

  onView() {
    if (!this.data) return;
    this.view.emit(this.data.id);
  }

  onFav() {
    if (!this.data) return;
    this.markFav.emit(this.data.id);
  }

  isFavorited(): boolean {
    if (!this.data || !this.currentUserId) return false;
    return (this.data.favorites || []).includes(this.currentUserId);
  }
}
