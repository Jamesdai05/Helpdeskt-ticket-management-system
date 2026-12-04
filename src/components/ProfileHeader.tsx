import { User } from "@/generated/prisma/client";

export type ProfileHeaderProps = {
  user: Pick<User, "id" | "email" | "name" | "role">;
};

const ProfileHeader = ({ user }: ProfileHeaderProps) => {
  return (
    <h1 className="font-semibold text-3xl capitalize">Hello,{user.name}!</h1>
  )
}
export default ProfileHeader
