import { Thread, ThreadComment } from "@/types/thread";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Pin, MessageCircle, Reply, ImagePlus } from "lucide-react";
import { useState } from "react";
import { getGravatarUrl } from "@/utils/hash";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ThreadCardProps {
  thread: Thread;
  isAdmin?: boolean;
  onStatusChange?: (id: string, status: 'approved' | 'rejected') => void;
  onPinChange?: (id: string, pinned: boolean) => void;
  onAddComment?: (threadId: string, comment: string, parentId?: string, image?: File) => void;
}

const statusColors = {
  pending: "bg-status-pending text-black",
  approved: "bg-status-approved text-white",
  rejected: "bg-status-rejected text-white",
};

const Comment = ({ 
  comment, 
  onReply, 
  replies 
}: { 
  comment: ThreadComment; 
  onReply: (content: string, parentId: string, image?: File) => void;
  replies?: ThreadComment[];
}) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [replyImage, setReplyImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleReply = () => {
    if (replyContent.trim()) {
      onReply(replyContent, comment.id, replyImage || undefined);
      setReplyContent("");
      setReplyImage(null);
      setImagePreview(null);
      setIsReplying(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert("Image size should be less than 5MB");
        return;
      }
      setReplyImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="space-y-2">
      <div className="bg-muted p-3 rounded-lg">
        <div className="flex items-start gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={getGravatarUrl(comment.email)} />
            <AvatarFallback>{comment.author[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-medium">{comment.author}</span>
                <div className="text-xs text-muted-foreground">{comment.email}</div>
              </div>
              <span className="text-sm text-muted-foreground">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-sm mt-1">{comment.content}</p>
            {comment.imageUrl && (
              <img 
                src={comment.imageUrl} 
                alt="Comment attachment" 
                className="mt-2 rounded-lg max-h-48 object-cover"
              />
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="mt-2"
          onClick={() => setIsReplying(!isReplying)}
        >
          <Reply className="h-4 w-4 mr-2" />
          Reply
        </Button>
      </div>

      {isReplying && (
        <div className="space-y-2 ml-6">
          <div className="flex gap-2">
            <Input
              placeholder="Write a reply..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById(`reply-image-${comment.id}`)?.click()}
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
            <input
              type="file"
              id={`reply-image-${comment.id}`}
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <Button onClick={handleReply}>Reply</Button>
          </div>
          {imagePreview && (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="max-h-32 rounded-lg object-cover"
              />
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => {
                  setReplyImage(null);
                  setImagePreview(null);
                }}
              >
                Remove
              </Button>
            </div>
          )}
        </div>
      )}

      {replies && replies.length > 0 && (
        <div className="ml-6 space-y-2">
          {replies.map((reply) => (
            <Comment
              key={reply.id}
              comment={reply}
              onReply={onReply}
              replies={reply.replies}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const ThreadCard = ({ 
  thread, 
  isAdmin = false, 
  onStatusChange, 
  onPinChange,
  onAddComment 
}: ThreadCardProps) => {
  const [newComment, setNewComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [commentImage, setCommentImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleAddComment = (content: string, parentId?: string) => {
    if (content.trim() && onAddComment) {
      onAddComment(thread.id, content, parentId, commentImage || undefined);
      if (!parentId) {
        setNewComment("");
        setCommentImage(null);
        setImagePreview(null);
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert("Image size should be less than 5MB");
        return;
      }
      setCommentImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleStatusChange = (newStatus: string) => {
    if (onStatusChange) {
      onStatusChange(thread.id, newStatus as 'approved' | 'rejected');
    }
  };

  const topLevelComments = thread.comments.filter(comment => !comment.parentId);
  const repliesByParentId = thread.comments.reduce((acc, comment) => {
    if (comment.parentId) {
      if (!acc[comment.parentId]) {
        acc[comment.parentId] = [];
      }
      acc[comment.parentId].push(comment);
    }
    return acc;
  }, {} as Record<string, ThreadComment[]>);

  return (
    <Card className={`p-4 mb-4 hover:shadow-lg transition-shadow ${thread.pinned ? 'border-2 border-primary' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-start gap-3">
          <Avatar>
            <AvatarImage src={getGravatarUrl(thread.email)} />
            <AvatarFallback>{thread.author[0]}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">{thread.author}</span>
              <span className="text-sm text-muted-foreground">
                {new Date(thread.createdAt).toLocaleDateString()}
              </span>
              {thread.pinned && (
                <Pin className="h-4 w-4 text-primary" />
              )}
            </div>
            <div className="text-sm text-muted-foreground">{thread.email}</div>
          </div>
        </div>
        <Badge className={statusColors[thread.status]}>
          {thread.status.charAt(0).toUpperCase() + thread.status.slice(1)}
        </Badge>
      </div>

      <p className="text-gray-600 mb-4">{thread.content}</p>
      <img
        src={thread.imageUrl}
        alt="Task update"
        className="w-full rounded-lg mb-4 object-cover h-64"
      />

      {isAdmin && (
        <div className="flex gap-2 justify-end mb-4">
          <Select
            value={thread.status}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            className={`${thread.pinned ? 'bg-primary text-white hover:bg-primary/90' : 'hover:bg-primary/10'}`}
            onClick={() => onPinChange?.(thread.id, !thread.pinned)}
          >
            <Pin className="mr-2 h-4 w-4" />
            {thread.pinned ? 'Unpin' : 'Pin'}
          </Button>
        </div>
      )}
      
      <div className="border-t pt-4">
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle className="h-4 w-4 mr-2" />
          {thread.comments.length} Comments
        </Button>
        
        {showComments && (
          <div className="space-y-4">
            {topLevelComments.map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                onReply={(content, parentId) => handleAddComment(content, parentId)}
                replies={repliesByParentId[comment.id]}
              />
            ))}
            
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('comment-image')?.click()}
                >
                  <ImagePlus className="h-4 w-4" />
                </Button>
                <input
                  type="file"
                  id="comment-image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button onClick={() => handleAddComment(newComment)}>Comment</Button>
              </div>
              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-32 rounded-lg object-cover"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setCommentImage(null);
                      setImagePreview(null);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="text-sm text-gray-500 mt-2">
        {new Date(thread.createdAt).toLocaleDateString()}
      </div>
    </Card>
  );
};

export default ThreadCard;
