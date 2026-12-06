import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ChangePasswordForm from "@/components/ChangePasswordForm"

const ChangePasswordPage = () => {
  return (
    <div className="grid h-[calc(100dvh - 64px)] place-items-center overflow-hidden bg-blue-50 px-4 py-16">
      <div className="w-full max-w-md space-y-6">
        <Link href="/profile" className="flex text-blue-300 hover:underline hover:text-blue-400 mb-6 items-center">
          <ArrowLeft size={20} />
          Back to Profile
        </Link>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
export default ChangePasswordPage;