import { Component, OnInit } from '@angular/core';
import { PostService } from '../../core/services/post.service';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Post } from '../../core/models/post.model';
import { CommonModule } from '@angular/common';
import { ListingCardComponent } from '../../shared/components/listing-card/listing-card.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  standalone: true,
  imports: [CommonModule, ListingCardComponent, NavbarComponent, ReactiveFormsModule]
})
export class HomeComponent implements OnInit {
  posts: Post[] = [];
  allPosts: Post[] = [];
  filteredPosts: Post[] = [];
  currentUserId = '';
  currentCarouselIndex = 0;
  carouselAutoPlayInterval: any;

  filterForm!: FormGroup;
  amenitiesList = ['Gym', 'Swimming Pool', 'Car Park', 'Visitors Parking', 'Power Backup', 'Garbage Disposal', 'Private Lawn', 'Water Heater', 'Laundry', 'Elevator', 'Club House'];

  constructor(
    private postService: PostService,
    private router: Router,
    private auth: AuthService,
    private fb: FormBuilder
  ){}

  ngOnInit(){
    this.initFilterForm();
    this.load();
    this.auth.getCurrentUser().subscribe(u => this.currentUserId = u ? u.id : '');
  }

  ngOnDestroy() {
    if (this.carouselAutoPlayInterval) {
      clearInterval(this.carouselAutoPlayInterval);
    }
  }

  initFilterForm(){
    this.filterForm = this.fb.group({
      query: [''],
      minPrice: [null],
      maxPrice: [null],
      amenity: ['']
    });
    this.filterForm.valueChanges.subscribe(()=> this.applyFilters());
  }

  get selectedAmenity(): string { return this.filterForm.get('amenity')?.value; }

  load(){
    this.postService.getPostsList().subscribe(p => {
      this.allPosts = p || [];
      // Show latest 5 properties (most recent first) in carousel
      this.posts = this.allPosts.slice().reverse().slice(0, 5);
      this.applyFilters();
      this.startCarousel();
    });
  }

  startCarousel() {
    if (this.carouselAutoPlayInterval) {
      clearInterval(this.carouselAutoPlayInterval);
    }
    if (this.posts.length > 1) {
      this.carouselAutoPlayInterval = setInterval(() => {
        this.currentCarouselIndex = (this.currentCarouselIndex + 1) % this.posts.length;
      }, 4000); // Change slide every 4 seconds
    }
  }

  prevSlide() {
    this.currentCarouselIndex = (this.currentCarouselIndex - 1 + this.posts.length) % this.posts.length;
  }

  nextSlide() {
    this.currentCarouselIndex = (this.currentCarouselIndex + 1) % this.posts.length;
  }

  isFavorited(postId: string): boolean {
    if (!this.currentUserId) return false;
    const post = this.posts.find(p => p.id === postId);
    if (!post) return false;
    return (post.favorites || []).includes(this.currentUserId);
  }

  viewPost(id: string){
    if (!id) return;
    this.router.navigate(['/post', id]);
  }

  markFavorite(id: string){
    if (!this.currentUserId) { this.router.navigate(['/login']); return; }
    this.postService.toggleFavorite(id, this.currentUserId).subscribe(()=> this.load());
  }

  applyFilters(){
    const v = this.filterForm ? this.filterForm.value : {};
    const q = (v.query || '').toString().trim().toLowerCase();
    const min = v.minPrice != null && v.minPrice !== '' ? Number(v.minPrice) : null;
    const max = v.maxPrice != null && v.maxPrice !== '' ? Number(v.maxPrice) : null;
    const selectedAmenity = this.selectedAmenity;

    this.filteredPosts = this.allPosts.filter(post => {
      // Query: match title or address
      if (q) {
        const inTitle = (post.title || '').toLowerCase().includes(q);
        const inAddr = (post.address || '').toLowerCase().includes(q);
        if (!inTitle && !inAddr) return false;
      }
      // Price range
      const price = Number(post.price || 0);
      if (min != null && price < min) return false;
      if (max != null && price > max) return false;
      // Amenities: if a single amenity selected, require the post to include it
      if (selectedAmenity) {
        const postA = post.amenities || [];
        if (!postA.includes(selectedAmenity)) return false;
      }
      return true;
    });
  }

  resetFilters(){
    this.filterForm.reset({ query: '', minPrice: null, maxPrice: null, amenity: '' });
    this.applyFilters();
  }
}

