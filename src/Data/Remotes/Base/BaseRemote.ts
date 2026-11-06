import {
  Firestore,
  collection,
  getDocs,
  initializeFirestore,
  orderBy,
  persistentLocalCache,
  query,
  where,
} from "firebase/firestore";

import { firebaseApp } from "@/content/firestore";

import { RemoteCollectionRequest } from "../../../Domain/Entities/Core/RemoteCollectionRequest";

export function BaseRemote() {
  async function requestCollection(props: RemoteCollectionRequest) {
    try {
      const { col, order, sort, whereCondition } = props;

      const db = firestore();
      const colRef = collection(db, col);

      let q = query(colRef);

      if (order) {
        q = query(q, orderBy(order, sort));
      }

      whereCondition?.forEach((condition) => {
        q = query(
          q,
          where(condition.field, condition.operator, condition.value),
        );
      });

      const data = await getDocs(q);
      return data;
    } catch (error: any) {
      console.error("Firebase fetch error:", error);
      throw new Error(`Unexpected Error While Fetching Data: ${error.message}`);
    }
  }

  return {
    requestCollection,
  };
}

let firestoreInstance: Firestore | null = null;

export function firestore(): Firestore {
  if (firestoreInstance) return firestoreInstance;

  firestoreInstance = initializeFirestore(firebaseApp(), {
    localCache: persistentLocalCache(),
  });

  return firestoreInstance;
}
