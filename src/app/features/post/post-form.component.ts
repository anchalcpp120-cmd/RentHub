import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-post-form',
  templateUrl: './post-form.component.html',
  styleUrls: ['./post-form.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent]
})
export class PostFormComponent implements OnInit {
  postForm: FormGroup;
  amenitiesList = ['Gym', 'Swimming Pool', 'Car Park', 'Visitors Parking', 'Power Backup', 'Garbage Disposal', 'Private Lawn', 'Water Heater', 'Laundry', 'Elevator', 'Club House'];
  buildingOptions = ['Flat', 'Room', 'House', 'Villa', 'Studio', 'Bungalow', 'Penthouse', '1RK', '2BHK', '3BHK', 'Other'];
  ownerId = '';
  existingPreview: any = null;
  selectedPhotos: string[] = [];
  isEditMode = false;
  editPostId = '';
  currentUserId = '';

  constructor(private fb: FormBuilder, private router: Router, private route: ActivatedRoute, private postService: PostService, private auth: AuthService) {
    this.postForm = this.fb.group({
      building: ['', Validators.required],
      buildingName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      shared: [false],
      contactName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      contactPhone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      contactEmail: ['', [Validators.required, Validators.email]],
      vegetarian: ['noPreference'],
      address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]],
      squareFeet: ['', Validators.required],
      stayType: ['long', Validators.required],
      price: ['', [Validators.required, Validators.min(100), Validators.max(10000000)]],
      negotiable: [false],
      priceMode: ['perMonth', Validators.required],
      furnished: [false, Validators.required],
      amenities: this.fb.array([]),
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1400)]]
    });

    this.amenitiesList.forEach(() => this.amenities.push(this.fb.control(false)));
    this.auth.getCurrentUser().subscribe(u => { 
      this.ownerId = u ? u.id : ''; 
      this.currentUserId = u ? u.id : '';
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.editPostId = params['id'];
        this.isEditMode = true;
        this.loadPostForEdit();
      } else {
        // Check for preview in sessionStorage (create flow)
        const raw = sessionStorage.getItem('rentPreview');
        if (raw) {
          try {
            this.existingPreview = JSON.parse(raw);
            this.populateForm(this.existingPreview);
          } catch (e) {
            // ignore parse errors
          }
        }
      }
    });
  }

  private loadPostForEdit() {
    this.postService.getPostById(this.editPostId).subscribe(post => {
      if (!post) {
        alert('Post not found');
        this.router.navigate(['/']);
        return;
      }

      // Check if current user is the owner
      if (post.ownerId !== this.currentUserId) {
        alert('You can only edit your own posts');
        this.router.navigate(['/post', this.editPostId]);
        return;
      }

      // Populate form with existing post data
      this.populateForm(post);
      if (post.images) {
        this.selectedPhotos = post.images.slice();
      }
    });
  }

  get amenities(): FormArray { return this.postForm.get('amenities') as FormArray; }

  submit() {
    if (this.postForm.invalid) { this.postForm.markAllAsTouched(); console.log('postForm invalid', this.postForm.errors, this.postForm.value); return; }

    const form = this.postForm.value;
    const selectedAmenities = this.amenitiesList.filter((a, idx) => form.amenities[idx]);
    
    if (this.isEditMode) {
      // Edit mode: update existing post directly
      const updatedPost = { ...form, amenities: selectedAmenities, images: this.selectedPhotos };
      this.postService.editPost(this.editPostId, updatedPost).subscribe(() => {
        alert('Property updated successfully');
        this.router.navigate(['/post', this.editPostId]);
      });
    } else {
      // Create mode: go to preview
      const preview = { ...form, amenities: selectedAmenities, ownerId: this.ownerId, images: this.selectedPhotos };
      sessionStorage.setItem('rentPreview', JSON.stringify(preview));
      this.router.navigate(['/preview']);
    }
  }

  private populateForm(preview: any) {
    if (!preview) { return; }

    // Handle boolean fields properly
    const furnished = preview.furnished === true || preview.furnished === 'true';
    const shared = preview.shared === true || preview.shared === 'true';
    const negotiable = preview.negotiable === true || preview.negotiable === 'true';

    // Use setTimeout to ensure form controls are ready
    setTimeout(() => {
      this.postForm.patchValue({
        building: preview.building ?? '',
        buildingName: preview.buildingName ?? '',
        title: preview.title ?? '',
        shared: shared,
        contactName: preview.contactName ?? '',
        contactPhone: preview.contactPhone ?? '',
        contactEmail: preview.contactEmail ?? '',
        vegetarian: preview.vegetarian ?? 'noPreference',
        address: preview.address ?? '',
        squareFeet: preview.squareFeet ?? '',
        stayType: preview.stayType ?? 'long',
        price: preview.price ?? '',
        negotiable: negotiable,
        priceMode: preview.priceMode ?? 'perMonth',
        furnished: furnished,
        description: preview.description ?? ''
      });

      if (Array.isArray(preview.amenities)) {
        this.amenities.controls.forEach((ctrl, idx) => {
          const name = this.amenitiesList[idx];
          ctrl.setValue(preview.amenities.includes(name));
        });
      }

      // load photos if present
      if (Array.isArray(preview.images)) {
        this.selectedPhotos = preview.images.slice();
      }

      // Mark form as untouched initially so validation errors don't show
      this.postForm.markAsUntouched();
    }, 100);
  }

  // Handle file input change, read files as data URLs and store in `selectedPhotos`
  async onPhotoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) { return; }

    const files = Array.from(input.files).slice(0, 10); // limit to 10 files
    const dataUrls: string[] = [];
    for (const file of files) {
      try {
        const dataUrl = await this.readFileAsDataURL(file);
        dataUrls.push(dataUrl as string);
      } catch (e) {
        // ignore read errors for individual files
      }
    }

    // Append to existing photos (user may add more)
    this.selectedPhotos = this.selectedPhotos.concat(dataUrls);
    // reset input value so selecting same files again will trigger change
    input.value = '';
  }

  private readFileAsDataURL(file: File): Promise<string | ArrayBuffer | null> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  removePhoto(index: number) {
    if (index < 0 || index >= this.selectedPhotos.length) { return; }
    this.selectedPhotos.splice(index, 1);
  }
}
