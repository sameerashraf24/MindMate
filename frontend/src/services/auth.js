import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from './firebase'

export function registerUser(email, password) {
  return createUserWithEmailAndPassword(auth, email, password)
}
