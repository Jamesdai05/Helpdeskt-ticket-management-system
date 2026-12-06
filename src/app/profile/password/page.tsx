import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ChangePasswordForm from "@/components/ChangePasswordForm"

const ChangePasswordPage = () => {
  return (
    <div className="min-h-screen bg-blue-50 px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <Link href="/profile" className="flex text-blue-300 hover:underline hover:text-blue-400">
          <ArrowLeft size={20} />
          Back to Profile
        </Link>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
export default ChangePasswordPage;