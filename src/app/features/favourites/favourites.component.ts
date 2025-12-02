import { Component, OnInit } from '@angular/core';
import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { Post } from '../../core/models/post.model';
import { CommonModule } from '@angular/common';
import { ListingCardComponent } from '../../shared/components/listing-card/listing-card.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-favourites',
  templateUrl: './favourites.component.html',
  styleUrls: ['./favourites.component.css'],
  standalone: true,
  imports: [CommonModule, ListingCardComponent, NavbarComponent]
})
export class FavouritesComponent implements OnInit {
  favoritePosts: Post[] = [];
  currentUserId = '';
  isLoading = true;

  constructor(
    private postService: PostService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.auth.getCurrentUser().subscribe(u => {
      this.currentUserId = u ? u.id : '';
      if (!this.currentUserId) {
        this.router.navigate(['/login']);
        return;
      }
      this.loadFavorites();
    });
  }

  loadFavorites() {
    this.isLoading = true;
    this.postService.getPostsList().subscribe(posts => {
      this.favoritePosts = (posts || []).filter(p => 
        p.favorites && p.favorites.includes(this.currentUserId)
      );
      this.isLoading = false;
    });
  }

  viewPost(id: string) {
    if (!id) return;
    this.router.navigate(['/post', id]);
  }

  markFavorite(id: string) {
    this.postService.toggleFavorite(id, this.currentUserId).subscribe(() => {
      this.loadFavorites();
    });
  }
}
