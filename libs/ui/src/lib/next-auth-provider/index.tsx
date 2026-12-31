"use client";

import { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";

// getServerSession cannot write cookies in the app router, so a refreshed token
// is only persisted when the client calls /api/auth/session
const SESSION_REFETCH_INTERVAL_SECONDS = 60;

interface NextAuthProviderProps {
  children: ReactNode;
  session?: Session | null;
}

const NextAuthProvider = ({ children, session }: NextAuthProviderProps) => {
  return (
    <SessionProvider
      session={session}
      refetchInterval={SESSION_REFETCH_INTERVAL_SECONDS}
    >
      {children}
    </SessionProvider>
  );
};

export { NextAuthProvider };
