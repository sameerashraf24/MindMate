import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'

import { auth } from './firebase'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export function registerUser(email, password) {
  return createUserWithEmailAndPassword(
    auth,
    email,
    password
  )
}


export function loginUser(email, password) {
  return signInWithEmailAndPassword(
    auth,
    email,
    password
  )
}


export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email)
}


export function continueWithGoogle() {
  const provider = new GoogleAuthProvider()
  return signInWithPopup(auth, provider)
}


export async function ensureGoogleUserProfile(user) {
  if (!user) {
    return null
  }

  const token = await user.getIdToken()

  const profileResponse = await fetch(
    `${API_BASE_URL}/users/profile`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (profileResponse.ok) {
    return user
  }

  if (profileResponse.status !== 404) {
    throw new Error('Unable to verify user profile.')
  }

  const createResponse = await fetch(
    `${API_BASE_URL}/users/profile`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: user.displayName || 'Google User',
      }),
    }
  )

  if (!createResponse.ok) {
    throw new Error('Failed to create user profile.')
  }

  return user
}


export async function getCurrentUserToken() {
  const user = auth.currentUser

  if (!user) {
    throw new Error('No authenticated Firebase user found.')
  }

  return user.getIdToken()
}