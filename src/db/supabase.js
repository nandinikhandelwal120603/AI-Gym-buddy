// supabase.js — session logging with offline queue

import { createClient } from '@supabase/supabase-js'

// ── Leave these blank; fill in .env ──────────────────────────────────────────
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
// ─────────────────────────────────────────────────────────────────────────────

const QUEUE_KEY = 'gym_session_queue'

let supabase = null

function getClient() {
  if (!supabase && SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  }
  return supabase
}

// ── Device ID ────────────────────────────────────────────────────────────────

function getDeviceId() {
  let id = localStorage.getItem('gym_device_id')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('gym_device_id', id)
  }
  return id
}

// ── Offline queue ─────────────────────────────────────────────────────────────

function getQueue() {
  try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]') } catch { return [] }
}

function saveQueue(q) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(q))
}

function enqueue(payload) {
  const q = getQueue()
  q.push(payload)
  saveQueue(q)
}

async function flushQueue() {
  const client = getClient()
  if (!client) return

  const q = getQueue()
  if (q.length === 0) return

  const remaining = []
  for (const item of q) {
    try {
      const { _type, id, ...dbPayload } = item
      
      if (_type === 'update' && id) {
        const { error } = await client.from('sessions').update(dbPayload).eq('id', id)
        if (error) remaining.push(item)
      } else {
        const { error } = await client.from('sessions').insert(dbPayload)
        // If it's a 400 Bad Request, the payload is invalid. Drop it to prevent infinite loops.
        if (error) {
          if (error.code && error.code.startsWith('42')) {
            console.warn('[supabase] Dropping invalid queue item:', error.message)
          } else {
            remaining.push(item)
          }
        }
      }
    } catch {
      remaining.push(item)
    }
  }
  saveQueue(remaining)
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Start a new session row.
 * @param {string[]} exerciseKeys
 * @returns {Promise<string|null>} session row id or null on failure
 */
export async function startSession(exerciseKeys) {
  const client = getClient()
  const payload = {
    device_id: getDeviceId(),
    started_at: new Date().toISOString(),
    exercises: exerciseKeys,
    completed: false,
    total_reps: 0,
    duration_seconds: 0,
  }

  if (!client) {
    console.warn('[supabase] No client — skipping session start')
    return null
  }

  try {
    const { data, error } = await client.from('sessions').insert(payload).select('id').single()
    if (error) throw error
    console.log('[supabase] Session started:', data.id)
    return data.id
  } catch (err) {
    console.warn('[supabase] Start failed, queuing:', err.message)
    enqueue({ ...payload, _type: 'start' })
    return null
  }
}

/**
 * Mark session as complete.
 * @param {string|null} id  session id from startSession
 * @param {Array<{key:string, targetReps:number}>} exercises
 * @param {number} durationSeconds
 */
export async function completeSession(id, exercises, durationSeconds) {
  const client = getClient()
  const totalReps = exercises.reduce((sum, e) => sum + e.targetReps, 0)

  const update = {
    ended_at: new Date().toISOString(),
    completed: true,
    exercises: exercises,
    total_reps: totalReps,
    duration_seconds: durationSeconds,
  }

  if (!client || !id) {
    console.warn('[supabase] No client or id — skipping complete')
    return
  }

  try {
    const { error } = await client.from('sessions').update(update).eq('id', id)
    if (error) throw error
    console.log('[supabase] Session completed:', id)
  } catch (err) {
    console.warn('[supabase] Complete failed, queuing:', err.message)
    enqueue({ ...update, id, _type: 'update' })
  }
}

// Flush any queued sessions on load
flushQueue()
