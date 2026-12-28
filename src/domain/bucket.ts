/**
 * Places a user on a scale from 0 to 99.99 for one flag.
 *
 * The same user always lands in the same place, so raising a rollout from 10%
 * to 20% keeps the first 10% switched on. Including the flag key means that the
 * same people are not first in line for every new feature.
 */
export function bucket(flagKey: string, userId: string): number {
  // FNV-1a, followed by a final mix so that similar ids spread out evenly.
  let hash = 0x811c9dc5
  for (const byte of new TextEncoder().encode(`${flagKey}:${userId}`)) {
    hash = Math.imul(hash ^ byte, 0x01000193)
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  hash ^= hash >>> 16
  return ((hash >>> 0) % 10_000) / 100
}
