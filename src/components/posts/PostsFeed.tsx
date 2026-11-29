import React, { useEffect, useState } from 'react';
import { getPosts, PostItem, createPost, uploadPostImage, deletePost } from '@/lib/api';
import { PostCard } from './PostCard';
import { Send, Image as ImageIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useAuth } from "@/context/AuthContext";

export function PostsFeed({ className }: { className?: string }) {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await getPosts();
      setPosts(data);
    } catch (e) {
      console.error("Failed to load posts", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePostCreated = (newPost: PostItem) => {
    setPosts(prev => [newPost, ...prev]);
  };

  const handlePostDeleted = async (id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    try {
      await deletePost(id);
    } catch (e) {
      console.error("Failed to delete post", e);
    }
  };

  if (loading) {
    return (
      <div className={cn("flex flex-col space-y-4 animate-pulse", className)}>
        {[1, 2].map((i) => (
          <Card key={i} className="h-72 bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("max-w-xl mx-auto flex flex-col w-full", className)}>
      {isAdmin && <CreatePostWidget onPostCreated={handlePostCreated} />}
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          isAdmin={isAdmin}
          onDelete={handlePostDeleted}
        />
      ))}
      <div className="py-8 text-center text-sm text-muted-foreground font-medium">
        You are all caught up!
      </div>
    </div>
  );
}

export function CreatePostWidget({ onPostCreated }: { onPostCreated?: (post: PostItem) => void }) {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageFile) return;

    setSubmitting(true);
    try {
      let finalImageUrl: string | undefined;
      if (imageFile) {
        setUploading(true);
        finalImageUrl = await uploadPostImage(imageFile);
        setUploading(false);
      }

      const newPost = await createPost({
        content,
        imageUrl: finalImageUrl,
        authorName: "System Admin",
        authorRole: "Administrator"
      });
      setContent('');
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onPostCreated?.(newPost);
    } catch (err) {
      console.error(err);
      setUploading(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mb-6 max-w-xl mx-auto w-full">
      <CardContent className="flex gap-3">
        <Avatar size="lg">
          <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-xs">
            SA
          </AvatarFallback>
        </Avatar>
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-3">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share an update or announcement..."
            className="resize-none border-0 bg-muted/40 focus-visible:ring-1"
          />

          {imagePreview && (
            <div className="relative w-full rounded-lg overflow-hidden border border-border">
              <img src={imagePreview} alt="Preview" className="w-full max-h-56 object-cover" />
              <Button
                type="button"
                size="icon-xs"
                variant="secondary"
                onClick={removeImage}
                className="absolute top-2 right-2 rounded-full"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          )}

          <Input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />

          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => fileInputRef.current?.click()}
              title="Upload image"
              className={cn(imagePreview ? "text-primary bg-primary/10" : "text-muted-foreground")}
            >
              <ImageIcon className="size-4" />
            </Button>

            <Button
              type="submit"
              disabled={submitting || (!content.trim() && !imageFile)}
              size="sm"
            >
              {uploading ? 'Uploading…' : submitting ? 'Posting…' : 'Post'}
              {!submitting && <Send className="size-3.5" data-icon="inline-end" />}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
