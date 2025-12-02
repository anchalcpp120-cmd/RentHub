import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { Post } from '../models/post.model';
import { CommentModel, ReplyModel } from '../models/comment.model';
import { v4 as uuid } from 'uuid';
import { of, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PostService {
  constructor(private storage: StorageService) {}

  private readAll() {
    return this.storage.read();
  }

  getPostsList(): Observable<Post[]> {
    const data = this.readAll();
    return of(data.posts || []);
  }

  getPostById(id: string): Observable<Post | undefined> {
    const data = this.readAll();
    return of((data.posts || []).find((p: Post) => p.id === id));
  }

  addNewPost(post: Partial<Post>): Observable<Post> {
    const data = this.readAll();
    const newPost: Post = {
      id: uuid(),
      title: post.title || 'Untitled',
      description: post.description || '',
      address: post.address || '',
      price: post.price || 0,
      negotiable: !!post.negotiable,
      priceMode: (post.priceMode as any) || 'perMonth',
      furnished: !!post.furnished,
      shared: !!post.shared,
      squareFeet: post.squareFeet,
      stayType: (post.stayType as any) || 'long',
      amenities: post.amenities || [],
      images: post.images || [],
      ownerId: post.ownerId || '',
      createdAt: new Date().toISOString(),
      favorites: [],
      comments: []
    };
    data.posts.push(newPost);
    this.storage.write(data);
    return of(newPost);
  }

  toggleFavorite(postId: string, userId: string): Observable<Post | undefined> {
    const data = this.readAll();
    const post: Post | undefined = data.posts.find((p: Post) => p.id === postId);
    if (!post) return of(undefined);
    post.favorites = post.favorites || [];
    const idx = post.favorites.indexOf(userId);
    if (idx === -1) post.favorites.push(userId);
    else post.favorites.splice(idx, 1);
    this.storage.write(data);
    return of(post);
  }

  addComment(postId: string, comment: Partial<CommentModel>): Observable<CommentModel | undefined> {
    const data = this.readAll();
    const post: Post | undefined = data.posts.find((p: Post) => p.id === postId);
    if (!post) return of(undefined);
    const newC: CommentModel = {
      id: uuid(),
      userId: comment.userId || '',
      userName: comment.userName || 'Anon',
      text: comment.text || '',
      createdAt: new Date().toISOString()
    };
    post.comments = post.comments || [];
    post.comments.push(newC);
    this.storage.write(data);
    return of(newC);
  }

  editPost(postId: string, updatedData: Partial<Post>): Observable<Post | undefined> {
    const data = this.readAll();
    const post: Post | undefined = data.posts.find((p: Post) => p.id === postId);
    if (!post) return of(undefined);
    
    Object.assign(post, updatedData);
    this.storage.write(data);
    return of(post);
  }

  addReply(postId: string, commentId: string, reply: Partial<ReplyModel>): Observable<ReplyModel | undefined> {
    const data = this.readAll();
    const post: Post | undefined = data.posts.find((p: Post) => p.id === postId);
    if (!post) return of(undefined);
    
    const comment = (post.comments || []).find(c => c.id === commentId);
    if (!comment) return of(undefined);
    
    const newReply: ReplyModel = {
      id: uuid(),
      userId: reply.userId || '',
      userName: reply.userName || 'Anon',
      text: reply.text || '',
      createdAt: new Date().toISOString()
    };
    
    comment.replies = comment.replies || [];
    comment.replies.push(newReply);
    this.storage.write(data);
    return of(newReply);
  }

  deletePost(postId: string): Observable<boolean> {
    const data = this.readAll();
    const index = data.posts.findIndex((p: Post) => p.id === postId);
    if (index === -1) return of(false);
    
    data.posts.splice(index, 1);
    this.storage.write(data);
    return of(true);
  }
}
