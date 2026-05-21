"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { TodoType } from "@/lib/points";

type AddTodoModalProps = {
  open: boolean;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (todo: {
    title: string;
    description: string | null;
    type: TodoType;
  }) => Promise<boolean>;
};

const todoTypeOptions: Array<{ label: string; value: TodoType }> = [
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
];

export function AddTodoModal({
  open,
  saving,
  onOpenChange,
  onCreate,
}: AddTodoModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TodoType>("today");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const created = await onCreate({
      title: title.trim(),
      description: description.trim() || null,
      type,
    });

    if (created) {
      setTitle("");
      setDescription("");
      setType("today");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a tiny step</DialogTitle>
          <DialogDescription>
            Choose when this little task should bloom. The due date is assigned automatically.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="todo-title">Title</Label>
            <Input
              id="todo-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="todo-description">Description</Label>
            <Textarea
              id="todo-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional details"
            />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Todo type">
              {todoTypeOptions.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant={type === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setType(option.value)}
                  aria-pressed={type === option.value}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving || title.trim().length === 0}>
              {saving ? "Adding..." : "Add tiny step"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
