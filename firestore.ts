// firestore.ts
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  WhereFilterOp,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase"; // Assuming you have this set up

// Type definitions
export type FirestoreDocument<T = DocumentData> = T & {
  id: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

// ===== CREATE OPERATIONS =====
createSubDocument;
/**
 * Create a document with a specific ID
 */
export async function createDocument<T extends DocumentData>(
  collectionPath: string,
  data: T,
  documentId?: string
): Promise<string> {
  try {
    const docRef = documentId
      ? doc(db, collectionPath, documentId)
      : doc(collection(db, collectionPath));

    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error creating document:", error);
    throw error;
  }
}

/**
 * Create a document with auto-generated ID
 */
export async function addDocument<T extends DocumentData>(
  collectionPath: string,
  data: T
): Promise<string> {
  try {
    const collectionRef = collection(db, collectionPath);

    const docRef = await addDoc(collectionRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error adding document:", error);
    throw error;
  }
}

/**
 * Create a document in a subcollection
 */
export async function createSubDocument<T extends DocumentData>(
  parentCollectionPath: string,
  parentDocumentId: string,
  subCollectionName: string,
  data: T,
  documentId?: string
): Promise<string> {
  try {
    const subCollectionPath = `${parentCollectionPath}/${parentDocumentId}/${subCollectionName}`;
    const docRef = documentId
      ? doc(db, subCollectionPath, documentId)
      : doc(collection(db, subCollectionPath));

    await setDoc(docRef, {
      ...data,
      parentId: parentDocumentId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error creating subdocument:", error);
    throw error;
  }
}

// ===== READ OPERATIONS =====

/**
 * Get a document by ID
 */
export async function getDocument<T extends DocumentData>(
  collectionPath: string,
  documentId: string
): Promise<FirestoreDocument<T> | null> {
  try {
    const docRef = doc(db, collectionPath, documentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as FirestoreDocument<T>;
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error getting document:", error);
    throw error;
  }
}

/**
 * Get all documents from a collection
 */
export async function getCollection<T extends DocumentData>(
  collectionPath: string
): Promise<FirestoreDocument<T>[]> {
  try {
    const collectionRef = collection(db, collectionPath);
    const querySnapshot = await getDocs(collectionRef);

    return querySnapshot.docs.map((doc) => {
      return { id: doc.id, ...doc.data() } as FirestoreDocument<T>;
    });
  } catch (error) {
    console.error("Error getting collection:", error);
    throw error;
  }
}

/**
 * Get documents from a collection with query
 */
export async function queryDocuments<T extends DocumentData>(
  collectionPath: string,
  conditions: {
    field: string;
    operator: WhereFilterOp;
    value: any;
  }[],
  orderByField?: string,
  orderDirection?: "asc" | "desc",
  limitCount?: number
): Promise<FirestoreDocument<T>[]> {
  try {
    const collectionRef = collection(db, collectionPath);

    // Build query with conditions
    let q = query(
      collectionRef,
      ...conditions.map((condition) =>
        where(condition.field, condition.operator, condition.value)
      )
    );

    // Add orderBy if specified
    if (orderByField) {
      q = query(q, orderBy(orderByField, orderDirection || "asc"));
    }

    // Add limit if specified
    if (limitCount) {
      q = query(q, limit(limitCount));
    }

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      return { id: doc.id, ...doc.data() } as FirestoreDocument<T>;
    });
  } catch (error) {
    console.error("Error querying documents:", error);
    throw error;
  }
}

/**
 * Get a document with its subcollections
 */
export async function getDocumentWithSubCollections<
  T extends DocumentData,
  S extends Record<string, DocumentData[]>
>(
  collectionPath: string,
  documentId: string,
  subCollections: string[]
): Promise<FirestoreDocument<T> & S> {
  try {
    // Get the main document
    const mainDoc = await getDocument<T>(collectionPath, documentId);

    if (!mainDoc) {
      throw new Error(`Document not found: ${collectionPath}/${documentId}`);
    }

    // Get all subcollections
    const result: Record<string, any> = { ...mainDoc };

    for (const subCollectionName of subCollections) {
      const subCollectionPath = `${collectionPath}/${documentId}/${subCollectionName}`;
      const subCollectionDocs = await getCollection(subCollectionPath);
      result[subCollectionName] = subCollectionDocs;
    }

    return result as FirestoreDocument<T> & S;
  } catch (error) {
    console.error("Error getting document with subcollections:", error);
    throw error;
  }
}

/**
 * Get documents from a specific subcollection across all documents
 */
export async function querySubcollectionGroup<T extends DocumentData>(
  subcollectionName: string,
  conditions: {
    field: string;
    operator: WhereFilterOp;
    value: any;
  }[] = []
): Promise<FirestoreDocument<T>[]> {
  try {
    const groupRef = collectionGroup(db, subcollectionName);

    // Build query with conditions
    let q = query(
      groupRef,
      ...conditions.map((condition) =>
        where(condition.field, condition.operator, condition.value)
      )
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      return { id: doc.id, ...doc.data() } as FirestoreDocument<T>;
    });
  } catch (error) {
    console.error("Error querying subcollection group:", error);
    throw error;
  }
}

// ===== UPDATE OPERATIONS =====

/**
 * Update a document
 */
export async function updateDocument<T extends Partial<DocumentData>>(
  collectionPath: string,
  documentId: string,
  data: T
): Promise<void> {
  try {
    const docRef = doc(db, collectionPath, documentId);

    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error updating document:", error);
    throw error;
  }
}

/**
 * Update a subdocument
 */
export async function updateSubDocument<T extends Partial<DocumentData>>(
  parentCollectionPath: string,
  parentDocumentId: string,
  subCollectionName: string,
  documentId: string,
  data: T
): Promise<void> {
  try {
    const docRef = doc(
      db,
      `${parentCollectionPath}/${parentDocumentId}/${subCollectionName}`,
      documentId
    );

    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error updating subdocument:", error);
    throw error;
  }
}

/**
 * Add item to array field
 */
export async function addToArray(
  collectionPath: string,
  documentId: string,
  fieldName: string,
  value: any
): Promise<void> {
  try {
    const docRef = doc(db, collectionPath, documentId);

    await updateDoc(docRef, {
      [fieldName]: arrayUnion(value),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding to array:", error);
    throw error;
  }
}

/**
 * Remove item from array field
 */
export async function removeFromArray(
  collectionPath: string,
  documentId: string,
  fieldName: string,
  value: any
): Promise<void> {
  try {
    const docRef = doc(db, collectionPath, documentId);

    await updateDoc(docRef, {
      [fieldName]: arrayRemove(value),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error removing from array:", error);
    throw error;
  }
}

// ===== DELETE OPERATIONS =====

/**
 * Delete a document
 */
export async function deleteDocument(
  collectionPath: string,
  documentId: string
): Promise<void> {
  try {
    const docRef = doc(db, collectionPath, documentId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting document:", error);
    throw error;
  }
}

/**
 * Delete a subdocument
 */
export async function deleteSubDocument(
  parentCollectionPath: string,
  parentDocumentId: string,
  subCollectionName: string,
  documentId: string
): Promise<void> {
  try {
    const docRef = doc(
      db,
      `${parentCollectionPath}/${parentDocumentId}/${subCollectionName}`,
      documentId
    );

    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting subdocument:", error);
    throw error;
  }
}

/**
 * Delete document and all its subcollections (WARNING: Requires Firestore Rules configuration)
 * Note: For large subcollections, consider using Cloud Functions instead
 */
export async function deleteDocumentWithSubcollections(
  collectionPath: string,
  documentId: string,
  subCollections: string
): Promise<void> {
  try {
    const batch = writeBatch(db);

    // Delete subdocuments first
    for (const subCollectionName of subCollections) {
      const subCollectionPath = `${collectionPath}/${documentId}/${subCollectionName}`;
      const subDocs = await getCollection(subCollectionPath);

      subDocs.forEach((subDoc) => {
        const subDocRef = doc(db, subCollectionPath, subDoc.id);
        batch.delete(subDocRef);
      });
    }

    // Delete the main document
    const docRef = doc(db, collectionPath, documentId);
    batch.delete(docRef);

    // Commit the batch
    await batch.commit();
  } catch (error) {
    console.error("Error deleting document with subcollections:", error);
    throw error;
  }
}

// ===== BATCH OPERATIONS =====

/**
 * Perform batch write operations
 */
export async function batchOperation(
  operations: Array<{
    type: "set" | "update" | "delete";
    collectionPath: string;
    documentId: string;
    data?: DocumentData;
  }>
): Promise<void> {
  try {
    const batch = writeBatch(db);

    operations.forEach((operation) => {
      const docRef = doc(db, operation.collectionPath, operation.documentId);

      switch (operation.type) {
        case "set":
          if (operation.data) {
            batch.set(docRef, {
              ...operation.data,
              updatedAt: serverTimestamp(),
              ...(operation.data.createdAt
                ? {}
                : { createdAt: serverTimestamp() }),
            });
          }
          break;
        case "update":
          if (operation.data) {
            batch.update(docRef, {
              ...operation.data,
              updatedAt: serverTimestamp(),
            });
          }
          break;
        case "delete":
          batch.delete(docRef);
          break;
      }
    });

    await batch.commit();
  } catch (error) {
    console.error("Error performing batch operation:", error);
    throw error;
  }
}

// ===== TRANSACTIONS =====

/**
 * Example of a transaction - implementing a counter increment
 * This ensures atomic operations that either all succeed or all fail
 */
export async function incrementCounter(
  collectionPath: string,
  documentId: string,
  field: string,
  incrementBy: number = 1
): Promise<void> {
  const docRef = doc(db, collectionPath, documentId);

  try {
    await updateDoc(docRef, {
      [field]: increment(incrementBy),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error incrementing counter:", error);
    throw error;
  }
}

// Helper to get Firestore increment
function increment(n: number) {
  return { __op: "increment", __val: n };
}
