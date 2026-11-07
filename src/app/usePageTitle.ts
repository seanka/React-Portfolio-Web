import { useEffect } from "react";

import { useProfile, useWorkHistory } from "@/content/resources";

/**
 * Names the tab from Firestore once the profile loads: the name, plus the current role when the
 * work history has one. The static <title> in index.html covers the moment before that.
 */
export function usePageTitle(): void {
  const profile = useProfile();
  const work = useWorkHistory();
  const name = profile.status === "ready" ? profile.data.name : undefined;
  const role = work.status === "ready" ? work.data.current?.role.title : undefined;

  useEffect(() => {
    if (name) document.title = role ? `${name}, ${role}` : name;
  }, [name, role]);
}
