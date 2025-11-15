
import { useState, useEffect } from "react";
import CreateThread from "@/components/CreateThread";
import ThreadCard from "@/components/ThreadCard";
import { Thread, ThreadComment } from "@/types/thread";
import { useToast } from "@/components/ui/use-toast";

const API_URL = "http://localhost:3001/api/threads";

const Index = () => {
  const [threads, setThreads] = useState<Thread[]>([]);
  const { toast } = useToast();
  const isAdmin = true; // This would normally come from auth state

  useEffect(() => {
    fetchThreads();
  }, []);

  const fetchThreads = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setThreads(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch threads",
        variant: "destructive",
      });
    }
  };

  const handleCreateThread = async (content: string, image: File) => {
    try {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('image', image);
      formData.append('author', 'Current User'); // This would normally come from auth
      formData.append('email', 'current.user@example.com'); // This would normally come from auth

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to create thread');

      const newThread = await response.json();
      setThreads([newThread, ...threads]);
      toast({
        title: "Success",
        description: "Your update has been posted",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create thread",
        variant: "destructive",
      });
    }
  };

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const response = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update status');

      const updatedThread = await response.json();
      setThreads(threads.map(thread => 
        thread.id === id ? updatedThread : thread
      ));
      toast({
        title: "Status Updated",
        description: `Thread has been ${status}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const handlePinChange = async (id: string, pinned: boolean) => {
    try {
      const response = await fetch(`${API_URL}/${id}/pin`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pinned }),
      });

      if (!response.ok) throw new Error('Failed to update pin status');

      const updatedThread = await response.json();
      setThreads(threads.map(thread => 
        thread.id === id ? updatedThread : thread
      ));
      toast({
        title: pinned ? "Thread Pinned" : "Thread Unpinned",
        description: pinned ? "Thread will appear at the top" : "Thread has been unpinned",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update pin status",
        variant: "destructive",
      });
    }
  };

  const handleAddComment = async (threadId: string, content: string, parentId?: string, image?: File) => {
    try {

      const formData = new FormData();
      formData.append('content', content);
      formData.append('author', 'Current User'); // This would normally come from auth
      formData.append('email', 'current.user@example.com'); // This would normally come from auth
      if (parentId) formData.append('parentId', parentId);
      if (image) formData.append('image', image);

      const response = await fetch(`${API_URL}/${threadId}/comments`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to add comment');

      const newComment = await response.json();
      setThreads(threads.map(thread =>
        thread.id === threadId
          ? { ...thread, comments: [...thread.comments, newComment] }
          : thread
      ));

      toast({
        title: "Comment Added",
        description: parentId ? "Your reply has been posted" : "Your comment has been posted",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      });
    }
  };

  const sortedThreads = [...threads].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Task Updates</h1>
      <CreateThread onSubmit={handleCreateThread} />
      <div className="space-y-4">
        {sortedThreads.map((thread) => (
          <ThreadCard
            key={thread.id}
            thread={thread}
            isAdmin={isAdmin}
            onStatusChange={handleStatusChange}
            onPinChange={handlePinChange}
            onAddComment={handleAddComment}
          />
        ))}
      </div>
    </div>
  );
};

export default Index;
