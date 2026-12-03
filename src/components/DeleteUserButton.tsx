"use client";

import { X } from "lucide-react";
import { deleteUserByAdmin } from "@/lib/data/userMutation";
import { useTransition } from "react";
import { toast } from "sonner";

type DeleteUserProps = {
  id: string;
  name: string;
};

const DeleteUserButton = ({ id, name }: DeleteUserProps) => {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;

    startTransition(async() => {
      const res = await deleteUserByAdmin(id);
      if (res.success) toast.success(res.message);
      else toast.error(res.message);
    });
  };

  return (
    <button
      onClick={handleDelete}
      type="button"
      className="text-white bg-red-500 p-1 rounded disabled:opacity-50"
      aria-label={`Delete ${name}`}
      disabled={isPending}
    >
      <X size={16} />
    </button>
  );
};
export default DeleteUserButton;
