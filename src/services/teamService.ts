// src/services/teamService.ts

import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "../auth/firebase";

export type AgentUser = {
  id: string;
  displayName: string;
  email: string | null;
  role: string | null;
};

/**
 * Subscribe to all users for a tenant who can act as agents.
 * 
 * We assume you have a Firestore "users" collection where each doc has:
 * - tenantId: string
 * - displayName: string
 * - email: string
 * - role: "OWNER" | "AGENT" | "MEMBER" | ...
 */
export function subscribeTenantAgents(
  tenantId: string,
  callback: (agents: AgentUser[]) => void
) {
  const usersRef = collection(db, "users");

  const q = query(
    usersRef,
    where("tenantId", "==", tenantId)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const agents: AgentUser[] = snapshot.docs
      .map((docSnap) => {
        const data = docSnap.data() as any;
        const role = (data.role as string | undefined) ?? null;

        return {
          id: docSnap.id,
          displayName:
            data.displayName ??
            data.name ??
            data.fullName ??
            "Unnamed User",
          email: data.email ?? null,
          role,
        };
      })
      // Optional: only treat certain roles as assignable agents
      .filter((user) =>
        user.role
          ? ["OWNER", "AGENT", "MEMBER"].includes(
              user.role.toUpperCase()
            )
          : true
      );

    callback(agents);
  });

  return unsubscribe;
}
