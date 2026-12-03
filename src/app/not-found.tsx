import { Link } from "lucide-react";

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center mx-auto">
      <h1 className="text-Bold text-2xl">Page Not Found</h1>
      <p className="text-red-500 text-lg font-semibold">The requested page is not found.</p>
      <Link href="/" className="rounded-lg bg-blue-600 px-6 py-3 text-white">
        Back to Home
      </Link>
    </div>
  );
}
export default NotFound