import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface CreateThreadProps {
  onSubmit: (content: string, image: File) => void;
}

const CreateThread = ({ onSubmit }: CreateThreadProps) => {
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const { toast } = useToast();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Image size should be less than 5MB",
          variant: "destructive",
        });
        return;
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !image) {
      toast({
        title: "Error",
        description: "Please add both content and image",
        variant: "destructive",
      });
      return;
    }
    onSubmit(content, image);
    setContent("");
    setImage(null);
    setPreview("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mb-8">
      <Textarea
        placeholder="Share your task update..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="min-h-[100px]"
      />
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Button type="button" variant="outline" className="w-full" onClick={() => document.getElementById('image-input')?.click()}>
            <ImagePlus className="mr-2 h-4 w-4" />
            Add Image
          </Button>
          <input
            type="file"
            id="image-input"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </div>
        {preview && (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-64 object-cover rounded-lg"
            />
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2"
              onClick={() => {
                setImage(null);
                setPreview("");
              }}
            >
              Remove
            </Button>
          </div>
        )}
        <Button type="submit" className="w-full">
          Post Update
        </Button>
      </div>
    </form>
  );
};

export default CreateThread;