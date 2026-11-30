"use client";

import Link from "next/link";
import logo from "../../public/logo.jpg";
import Image from "next/image";
import LogOutButton from "./LogOutButton";
import MobileNav from "./MobileNav";
import { useAuth } from "./AuthContextProvider";
import NavigationLinks from "./NavigationLinks";
import { adminLinks, userLinks } from "@/constants/navigations";

const Navbar = () => {

  const { user, isAuthenticated } = useAuth();

  const links=user?.role ==="ADMIN" ? adminLinks : userLinks


  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-blue-600 backdrop-blur-sm">
      <nav className="mx-auto h-16 max-w-7xl flex justify-between items-center gap-4 px-4 sm:px-6 relative">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <Image
            src={logo}
            alt="QuickTicket logo"
            width={40}
            height={40}
            // priority
            className="size-10 rounded-md"
          />
          <span className="text-xl tracking-tight">QuickTicket</span>
        </Link>
        {isAuthenticated && <NavigationLinks links={links} />}
        <div className="hidden items-center gap-2 text-white md:flex">
          {isAuthenticated ? (
            <>
              <p>Welcome,{user?.name}</p>
              <LogOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="button">
                LogIn
              </Link>
              {/* <Link href="/register" className='primary'>SignUp</Link> */}
            </>
          )}
        </div>
        <MobileNav links={links} user={user} />
      </nav>
    </header>
  );
};
export default Navbar;
