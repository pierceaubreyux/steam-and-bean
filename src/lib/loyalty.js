import { doc, getDoc, updateDoc, runTransaction } from 'firebase/firestore'
import { db } from '../firebase'

const POINTS_FOR_TOKEN = 6

export async function getCustomerData(uid) {
  const snap = await getDoc(doc(db, 'customers', uid))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

export async function awardPoint(uid) {
  return runTransaction(db, async (transaction) => {
    const ref = doc(db, 'customers', uid)
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Customer not found')

    const data = snap.data()
    let newPoints = data.points + 1
    let newTokens = data.tokens

    if (newPoints >= POINTS_FOR_TOKEN) {
      newPoints = newPoints - POINTS_FOR_TOKEN
      newTokens += 1
    }

    transaction.update(ref, { points: newPoints, tokens: newTokens })
    return { points: newPoints, tokens: newTokens, name: data.name, email: data.email }
  })
}

export async function redeemToken(uid) {
  return runTransaction(db, async (transaction) => {
    const ref = doc(db, 'customers', uid)
    const snap = await transaction.get(ref)
    if (!snap.exists()) throw new Error('Customer not found')

    const data = snap.data()
    if (data.tokens < 1) throw new Error('No tokens available to redeem')

    transaction.update(ref, { tokens: data.tokens - 1, points: 0 })
    return { points: 0, tokens: data.tokens - 1, name: data.name }
  })
}
