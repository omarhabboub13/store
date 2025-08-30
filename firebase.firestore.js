import {
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
} from "firebase/firestore";
import { db } from "./firebase";
export const getDocumentWithSubcollections = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.log("No such document!");
      return null;
    }

    let documentData = docSnap.data();

    // Get all subcollections
    const subCollections = await listCollections(docRef);
    const subCollectionData = {};

    for (const subCollection of subCollections) {
      const subCollectionName = subCollection.id;
      const subDocs = await getDocs(
        collection(db, collectionName, docId, subCollectionName)
      );

      subCollectionData[subCollectionName] = subDocs.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    }

    return { ...documentData, subcollections: subCollectionData };
  } catch (error) {
    console.error("Error fetching document with subcollections: ", error);
    return null;
  }
};

// Create or Update a document (Optional docId)

export const createDocument = async (
  collectionName,
  docId,
  data,
  subCollection,
  subDocId,
  subData
) => {
  try {
    if (subCollection && subData) {
      // If subcollection is provided, store data inside it
      const subDocRef = doc(db, collectionName, docId, subCollection, subDocId);
      await setDoc(subDocRef, subData, { merge: true });
      console.log("Subcollection document successfully written!");
    } else {
      // Otherwise, store data in the main collection
      const docRef = doc(db, collectionName, docId);
      await setDoc(docRef, data, { merge: true });
      console.log("Document successfully written!");
    }
  } catch (error) {
    console.error("Error adding document: ", error);
  }
};
// Read a document
export const getDocument = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log("No such document!");
      return null;
    }
  } catch (error) {
    console.error("Error fetching document: ", error);
    return null;
  }
};

// Update a document
export const updateDocument = async (collectionName, docId, data) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, data);
    console.log("Document successfully updated!");
  } catch (error) {
    console.error("Error updating document: ", error);
  }
};

// Delete a document
export const deleteDocument = async (collectionName, docId) => {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    console.log("Document successfully deleted!");
  } catch (error) {
    console.error("Error deleting document: ", error);
  }
};
