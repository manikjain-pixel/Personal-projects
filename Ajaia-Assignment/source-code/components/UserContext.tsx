"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SEEDED_USERS } from "@/lib/users";

const UserContext = createContext({
  userId: "alice",
  setUserId: (_id: string) => {},
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserIdState] = useState(() => {
    if (typeof window === "undefined") return "alice";
    return localStorage.getItem("draftly-user") || "alice";
  });
  const setUserId = (id: string) => {
    localStorage.setItem("draftly-user", id);
    setUserIdState(id);
  };
  const value = useMemo(() => ({ userId, setUserId }), [userId]);
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useCurrentUser() {
  return useContext(UserContext);
}

export function UserSwitcher() {
  const { userId, setUserId } = useCurrentUser();
  return (
    <div className="user-select">
      <span>Viewing as</span>
      <select
        aria-label="Current user"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      >
        {SEEDED_USERS.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>
    </div>
  );
}
