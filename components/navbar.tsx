"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <nav className="fixed left-0 top-0 z-20 mx-auto flex h-[70px] w-full items-center border-b-4 border-border bg-secondary-background px-5">
      <div className="mx-auto flex w-[1300px] max-w-full items-center justify-between text-foreground">
        <div className="flex items-center gap-10">
          <Link
            className="flex size-10 items-center justify-center rounded-base border-2 border-border bg-main text-[22px] font-heading text-main-foreground shadow-nav transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none"
            href="/"
          >
            T
          </Link>

          <div className="hidden items-center gap-10 text-base font-base lg:flex">
            <Link href="/pricing" className="hover:text-main transition-colors">
              Pricing
            </Link>
            {isAuthenticated && (
              <Link href="/dashboard" className="hover:text-main transition-colors">
                Dashboard
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <Link
                href="/settings"
                className="flex items-center justify-center rounded-base border-2 border-border bg-secondary-background px-4 h-9 font-base text-sm shadow-nav transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none"
              >
                Settings
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center justify-center rounded-base border-2 border-border bg-secondary-background px-4 h-9 font-base text-sm shadow-nav transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center justify-center rounded-base border-2 border-border bg-secondary-background px-4 h-9 font-base text-sm shadow-nav transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="flex items-center justify-center rounded-base border-2 border-border bg-main px-4 h-9 font-base text-sm text-main-foreground shadow-nav transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
