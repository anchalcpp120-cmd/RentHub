import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { PostFormComponent } from './features/post/post-form.component';
import { PostDetailsComponent } from './features/post/post-details.component';
import { PostPreviewComponent } from './features/post/post-preview.component';
import { FavouritesComponent } from './features/favourites/favourites.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'create', component: PostFormComponent, canActivate: [AuthGuard] },
  { path: 'edit/:id', component: PostFormComponent, canActivate: [AuthGuard] },
  { path: 'preview', component: PostPreviewComponent, canActivate: [AuthGuard] },
  { path: 'favourites', component: FavouritesComponent, canActivate: [AuthGuard] },
  { path: 'post/:id', component: PostDetailsComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
