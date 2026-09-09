import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth'

import { auth } from './firebase'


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


export async function getCurrentUserToken() {
  const user = auth.currentUser

  if (!user) {
    throw new Error('No authenticated Firebase user found.')
  }

  return user.getIdToken()
}