'use client';
import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface WallPost {
  id: number;
  userId: string;
  userName: string;
  userAvatar: string;
  username: string;
  isVerified: boolean;
  content: string;
  timestamp: string;
  authorAvatar?: string;
  author?: string;
  likes: number;
  shares: number;
  isLiked: boolean;
  isShared: boolean;
  showComments: boolean;
  newComment?: string;
  status?: string;
  statusPost?: string;
  comments: Array<{
    id: number;
    author: string;
    authorAvatar: string;
    content: string;
    timestamp: string;
  }>;
}

interface WallPostsContextType {
  wallPosts: WallPost[];
  addWallPost: (
    post: Omit<
      WallPost,
      | 'id'
      | 'likes'
      | 'shares'
      | 'isLiked'
      | 'isShared'
      | 'showComments'
      | 'comments'
      | 'status'
      | 'statusPost'
    >
  ) => void;
  toggleLike: (postId: number) => void;
  toggleShare: (postId: number) => void;
  toggleComments: (postId: number) => void;
  addComment: (
    postId: number,
    comment: { author: string; authorAvatar: string; content: string }
  ) => void;
  updateCommentText: (postId: number, text: string) => void;
  deletePost: (postId: number) => void;
}

const WallPostsContext = createContext<WallPostsContextType | undefined>(undefined);

export const WallPostsProvider = ({ children }: { children: ReactNode }) => {
  const [wallPosts, setWallPosts] = useState<WallPost[]>([]);

  const addWallPost = (
    post: Omit<
      WallPost,
      'id' | 'likes' | 'shares' | 'isLiked' | 'isShared' | 'showComments' | 'comments'
    >
  ) => {
    const newPost: WallPost = {
      ...post,
      id: Date.now(),
      likes: 0,
      shares: 0,
      isLiked: false,
      isShared: false,
      showComments: false,
      comments: [],
    };
    setWallPosts(prev => [newPost, ...prev]);
  };

  const toggleLike = (postId: number) => {
    setWallPosts(prev =>
      prev.map(post =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  const toggleShare = (postId: number) => {
    setWallPosts(prev =>
      prev.map(post =>
        post.id === postId
          ? {
              ...post,
              isShared: !post.isShared,
              shares: post.isShared ? post.shares - 1 : post.shares + 1,
            }
          : post
      )
    );
  };

  const toggleComments = (postId: number) => {
    setWallPosts(prev =>
      prev.map(post => (post.id === postId ? { ...post, showComments: !post.showComments } : post))
    );
  };

  const addComment = (
    postId: number,
    comment: { author: string; authorAvatar: string; content: string }
  ) => {
    setWallPosts(prev =>
      prev.map(post => {
        if (post.id === postId) {
          const newComment = {
            id: Date.now(),
            ...comment,
            timestamp: 'Just now',
          };
          return {
            ...post,
            comments: [...post.comments, newComment],
            newComment: '',
          };
        }
        return post;
      })
    );
  };

  const updateCommentText = (postId: number, text: string) => {
    setWallPosts(prev =>
      prev.map(post => (post.id === postId ? { ...post, newComment: text } : post))
    );
  };

  const deletePost = (postId: number) => {
    setWallPosts(prev => prev.filter(post => post.id !== postId));
  };

  return (
    <WallPostsContext.Provider
      value={{
        wallPosts,
        addWallPost,
        toggleLike,
        toggleShare,
        toggleComments,
        addComment,
        updateCommentText,
        deletePost,
      }}
    >
      {children}
    </WallPostsContext.Provider>
  );
};

export const useWallPosts = () => {
  const context = useContext(WallPostsContext);
  if (context === undefined) {
    throw new Error('useWallPosts must be used within a WallPostsProvider');
  }
  return context;
};
