import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  UserCredential,
} from "firebase/auth";
import { auth } from "./firebase.js";


// Function to register a user with email and password
export const registerUser = async (
  email: string,
  password: string
): Promise<UserCredential | null> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    await sendEmailVerification(userCredential.user);
    console.log("Verification email sent.");
    return userCredential;
  } catch (error) {
    console.error("Error registering user:", error);
    return null;
  }
};

// Function to sign in a user
export const loginUser = async (
  email: string,
  password: string
): Promise<UserCredential | null> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    if (!userCredential.user.emailVerified) {
      console.warn("Please verify your email before logging in.");
      return null;
    }
    return userCredential;
  } catch (error) {
    console.error("Error logging in:", error);
    return null;
  }
};
