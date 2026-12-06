import type { Roles } from "@/generated/prisma/enums";
import { User, Pen, Calendar } from "lucide-react"
import Link from "next/link";



const PersonalInfo = ({ user, createdAt }: { user: { name: string; email: string; role: Roles;}, createdAt: Date; }) => {
  return (
    <div className="flex flex-col justify-center p-6 gap-6 mx-auto border border-slate-300 rounded">
      <div className="flex justify-between items-center px-16 py-8 border-b border-slate-200">
        <div className="flex gap-2">
          <User size={26} />
          <div className="flex flex-col">
            <h1>Personal Information</h1>
            <p className="text-sm text-slate-500">View and update your details</p>
          </div>
        </div>
        <Link href="/profile/password" className="text-sm p-1 border rounded-full flex gap-1 items-center">
          <Pen size={16} />
          <p>Edit Profile</p>
        </Link>
      </div>
      <div className="info grid grid-cols-1 md:grid-cols-2 mx-auto w-full px-6 gap-3">
        <div className="flex flex-col gap-2">
          <dt>Full name</dt>
          <p>{user.name}</p>
        </div>
        <div className="flex flex-col gap-2">
          <dt>Email</dt>
          <p>{user.email}</p>
        </div>
        <div className="flex flex-col gap-2">
          <dt>Account Role</dt>
          <p>{user.role}</p>
        </div>
        <div className="flex flex-col gap-2">
          <dt>Member Since</dt>
          <p className="flex gap-2 items-center">
            <Calendar size={16} />
            <span>{new Date(createdAt).toLocaleDateString()}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
export default PersonalInfo