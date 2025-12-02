import { CommentModel } from './comment.model';

export interface Post {
  id: string;
  title: string;
  description: string;
  address: string;
  price: number;
  negotiable: boolean;
  priceMode: 'perMonth' | 'utilitiesIncluded';
  furnished: boolean;
  shared: boolean;
  squareFeet?: number;
  stayType?: 'long' | 'short' | 'both';
  amenities: string[];
  images?: string[]; // data urls (optional)
  ownerId: string;
  createdAt: string;
  favorites?: string[]; // userIds
  comments?: CommentModel[];
}
