"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

import { ChevronDown, UserRound, LockKeyhole, LayoutDashboard } from "lucide-react";

import LogOutButton from "./LogOutButton";

type UserDropdownProps = {
  user: {
    name: string;
    email: string;
    role: "USER" | "ADMIN";
  };
};


const DropDownMenu = ({user}:UserDropdownProps) => {

  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  // console.log(initials);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };



    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key == "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const links = [
    {
      label: "My Profile",
      href: "/profile",
      icon: UserRound,
    },
    {
      label: "Change Password",
      href: "/profile/password",
      icon: LockKeyhole,
    },
    ...(user.role === "ADMIN"
      ? [
          {
            label: "User Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
          },
        ]
      : []),
  ];

  return (
    <div ref={dropdownRef} className="relative">
      {/* Dropdown trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="user-dropdown"
        className="flex cursor-pointer items-center gap-2 rounded-lg p-2 text-white hover:bg-white/10"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
          {initials}
        </span>

        <span className="font-medium">{user.name}</span>

        <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown content */}
      {isOpen && (
        <div
          id="user-dropdown"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg"
        >
          {/* User information */}
          <div className="border-b border-slate-200 p-4">
            <p className="font-semibold text-slate-900">{user.name}</p>

            <p className="truncate text-sm text-slate-500">{user.email}</p>

            <span className="mt-2 inline-block rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600">
              {user.role === "ADMIN" ? "Administrator" : "User"}
            </span>
          </div>

          {/* Navigation links */}
          <div className="space-y-1 p-2">
            {links.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-slate-100"
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </div>

          {/* Logout */}
          <div className="border-t border-slate-200 p-2">
            <LogOutButton />
          </div>
        </div>
      )}
    </div>
  );
}
export default DropDownMenu