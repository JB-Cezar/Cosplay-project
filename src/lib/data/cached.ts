'use cache'

// Leituras públicas em cache. Toda entrada leva a tag PUBLIC_DATA_TAG; o admin
// invalida com revalidateTag('public-data', 'max') (ou updateTag em Server Actions).
import { cacheLife, cacheTag } from 'next/cache'
import {
  getAllEventPhotos,
  getAllEvents,
  getAllParticipations,
  getAllPeople,
  getEventBySlug,
  getPersonBySlug,
} from '@/lib/data/queries'

export async function getAllEventsCached() {
  cacheLife('minutes')
  cacheTag('public-data')
  return getAllEvents()
}

export async function getEventBySlugCached(slug: string) {
  cacheLife('minutes')
  cacheTag('public-data')
  return getEventBySlug(slug)
}

export async function getAllPeopleCached() {
  cacheLife('minutes')
  cacheTag('public-data')
  return getAllPeople()
}

export async function getPersonBySlugCached(slug: string) {
  cacheLife('minutes')
  cacheTag('public-data')
  return getPersonBySlug(slug)
}

export async function getAllParticipationsCached() {
  cacheLife('minutes')
  cacheTag('public-data')
  return getAllParticipations()
}

export async function getAllEventPhotosCached() {
  cacheLife('minutes')
  cacheTag('public-data')
  return getAllEventPhotos()
}
