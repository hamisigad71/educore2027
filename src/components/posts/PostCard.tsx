import React, { useState } from 'react';
import { Heart, MessageCircle, Send, MoreHorizontal, Bookmark, Trash2 } from 'lucide-react';
import { formatDistanceToNow, cn } from '@/lib/utils';
import { PostItem } from '@/lib/api';
import { Card, CardAction, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface PostCardProps {
  post: PostItem;
  className?: string;
  isAdmin?: boolean;
  onDelete?: (id: string) => void;
}

export function PostCard({ post, className, isAdmin, onDelete }: PostCardProps) {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);

  const handleLike = () => {
    setLiked(!liked);
    setLikesCount(liked ? likesCount - 1 : likesCount + 1);
  };

  return (
    <Card className={cn("mb-6 gap-3", className)}>
      <CardHeader className="items-center">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-xs">
              {post.authorAvatar || post.authorName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">
              {post.authorName}
            </p>
            <div className="flex items-center text-xs text-muted-foreground gap-1">
              <span>{post.authorRole}</span>
              <span>•</span>
              <span suppressHydrationWarning>
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
        <CardAction className="flex items-center gap-1">
          {isAdmin && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete?.(post.id)}
              className="text-muted-foreground hover:text-destructive"
              title="Delete post"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
            <MoreHorizontal className="size-4" />
          </Button>
        </CardAction>
      </CardHeader>

      {post.imageUrl && (
        <div className="w-full bg-muted/40">
          <img
            src={post.imageUrl}
            alt="Post content"
            className="w-full h-auto object-contain"
            loading="lazy"
          />
        </div>
      )}

      <CardContent className="space-y-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleLike}
              className={cn(liked ? "text-rose-500 hover:text-rose-600" : "text-muted-foreground")}
            >
              <Heart className="size-5" fill={liked ? "currentColor" : "none"} />
            </Button>
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
              <MessageCircle className="size-5" />
            </Button>
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
              <Send className="size-5" />
            </Button>
          </div>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
            <Bookmark className="size-5" />
          </Button>
        </div>

        <p className="font-semibold text-sm text-foreground">
          {likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}
        </p>

        <div className="text-sm text-foreground/90 leading-relaxed break-words whitespace-pre-wrap">
          <span className="font-semibold mr-2">{post.authorName}</span>
          {post.content}
        </div>
      </CardContent>

      {(post.commentsCount || 0) > 0 && (
        <CardFooter className="bg-transparent border-t-0 pt-0">
          <Button variant="link" size="xs" className="px-0 text-muted-foreground">
            View all {post.commentsCount} comments
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
