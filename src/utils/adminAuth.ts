// ── Admin Auth Utility ──────────────────────────────────────────────
// All data stored in localStorage. Passwords are SHA-256 hashed.
// Default admin: admin@synora.dev / Admin@123

export interface AdminUser {
  id: string
  firstName: string
  lastName: string
  email: string
  passwordHash: string
  isDefault?: boolean
  mustChangePassword?: boolean
  createdAt: string
}

export interface Project {
  id: string
  title: string
  description: string
  imageUrl: string
  buttonLabel: string
  buttonUrl: string
  category: string
  createdAt: string
}

const ADMIN_KEY = 'synora_admins'
const SESSION_KEY = 'synora_admin_session'
const PROJECTS_KEY = 'synora_projects'
const DEFAULT_EMAIL = 'admin@synora.dev'
const DEFAULT_PASS = 'Admin@123'

// ── Login rate-limiting & session expiry ─────────────────────────────
const LOGIN_ATTEMPTS_KEY = 'synora_login_attempts'
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 5 * 60 * 1000 // 5 minutes
const SESSION_MAX_AGE_MS = 60 * 60 * 1000 // 1 hour idle expiry

interface AttemptState {
  count: number
  firstAttemptAt: number
  lockedUntil?: number
}

function getAttemptState(): AttemptState {
  try {
    return JSON.parse(localStorage.getItem(LOGIN_ATTEMPTS_KEY) || 'null') ?? { count: 0, firstAttemptAt: Date.now() }
  } catch {
    return { count: 0, firstAttemptAt: Date.now() }
  }
}

function saveAttemptState(state: AttemptState) {
  localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(state))
}

function clearAttemptState() {
  localStorage.removeItem(LOGIN_ATTEMPTS_KEY)
}

/** Returns remaining lockout seconds if locked, otherwise 0. */
export function getLoginLockoutRemaining(): number {
  const state = getAttemptState()
  if (state.lockedUntil && state.lockedUntil > Date.now()) {
    return Math.ceil((state.lockedUntil - Date.now()) / 1000)
  }
  return 0
}

function registerFailedAttempt() {
  const state = getAttemptState()
  const now = Date.now()
  // Reset window if it's been a while since the first attempt
  if (now - state.firstAttemptAt > LOCKOUT_MS) {
    saveAttemptState({ count: 1, firstAttemptAt: now })
    return
  }
  const count = state.count + 1
  const next: AttemptState = { count, firstAttemptAt: state.firstAttemptAt }
  if (count >= MAX_ATTEMPTS) {
    next.lockedUntil = now + LOCKOUT_MS
  }
  saveAttemptState(next)
}

// ── SHA-256 hash (Web Crypto API) ────────────────────────────────────
export async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder()
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(text))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// ── Seed default admin if not exists ─────────────────────────────────
export async function seedDefaultAdmin() {
  const existing = getAdmins()
  if (existing.length === 0) {
    const hash = await sha256(DEFAULT_PASS)
    const defaultAdmin: AdminUser = {
      id: crypto.randomUUID(),
      firstName: 'Super',
      lastName: 'Admin',
      email: DEFAULT_EMAIL,
      passwordHash: hash,
      isDefault: true,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    }
    saveAdmins([defaultAdmin])
  }
}

// ── Activity Log ──────────────────────────────────────────────────────
export interface ActivityEntry {
  id: string
  actorId: string
  actorName: string
  action: string
  target?: string
  ts: string
}

const ACTIVITY_KEY = 'synora_activity_log'
const MAX_ACTIVITY_ENTRIES = 200

export function getActivityLog(): ActivityEntry[] {
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]')
  } catch {
    return []
  }
}

export function logActivity(actor: AdminUser, action: string, target?: string) {
  const log = getActivityLog()
  const entry: ActivityEntry = {
    id: crypto.randomUUID(),
    actorId: actor.id,
    actorName: `${actor.firstName} ${actor.lastName}`,
    action,
    target,
    ts: new Date().toISOString(),
  }
  log.unshift(entry)
  // Cap log size so it doesn't grow localStorage unbounded
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log.slice(0, MAX_ACTIVITY_ENTRIES)))
}

// ── CRUD: Admins ──────────────────────────────────────────────────────
export function getAdmins(): AdminUser[] {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveAdmins(admins: AdminUser[]) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admins))
}

export async function createAdmin(
  firstName: string,
  lastName: string,
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const admins = getAdmins()
  if (admins.find((a) => a.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: 'Email already exists' }
  }
  const hash = await sha256(password)
  admins.push({
    id: crypto.randomUUID(),
    firstName,
    lastName,
    email,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  })
  saveAdmins(admins)
  return { ok: true }
}

export async function updateAdmin(
  id: string,
  updates: Partial<Pick<AdminUser, 'firstName' | 'lastName' | 'email'>> & {
    newPassword?: string
  }
): Promise<{ ok: boolean; error?: string }> {
  const admins = getAdmins()
  const idx = admins.findIndex((a) => a.id === id)
  if (idx === -1) return { ok: false, error: 'Admin not found' }

  if (updates.email) {
    const dup = admins.find(
      (a) => a.email.toLowerCase() === updates.email!.toLowerCase() && a.id !== id
    )
    if (dup) return { ok: false, error: 'Email already in use' }
    admins[idx].email = updates.email
  }
  if (updates.firstName) admins[idx].firstName = updates.firstName
  if (updates.lastName) admins[idx].lastName = updates.lastName
  if (updates.newPassword) {
    admins[idx].passwordHash = await sha256(updates.newPassword)
    admins[idx].mustChangePassword = false
  }

  saveAdmins(admins)
  return { ok: true }
}

export function deleteAdmin(id: string): { ok: boolean; error?: string } {
  const admins = getAdmins()
  if (admins.length === 1) return { ok: false, error: 'Cannot delete last admin' }
  saveAdmins(admins.filter((a) => a.id !== id))
  return { ok: true }
}

// ── Login / Session ───────────────────────────────────────────────────
export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; admin?: AdminUser; error?: string }> {
  const lockoutRemaining = getLoginLockoutRemaining()
  if (lockoutRemaining > 0) {
    const mins = Math.ceil(lockoutRemaining / 60)
    return { ok: false, error: `Too many failed attempts. Try again in ${mins} minute${mins !== 1 ? 's' : ''}.` }
  }

  const admins = getAdmins()
  const admin = admins.find((a) => a.email.toLowerCase() === email.toLowerCase())
  const hash = await sha256(password)

  if (!admin || hash !== admin.passwordHash) {
    registerFailedAttempt()
    return { ok: false, error: 'Invalid email or password' }
  }

  clearAttemptState()
  // Store session (just the id — no sensitive data). ts is refreshed on each
  // getSession() call while active, and checked against SESSION_MAX_AGE_MS.
  localStorage.setItem(SESSION_KEY, JSON.stringify({ id: admin.id, ts: Date.now() }))
  return { ok: true, admin }
}

export function getSession(): AdminUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const { id, ts } = JSON.parse(raw)
    if (typeof ts !== 'number' || Date.now() - ts > SESSION_MAX_AGE_MS) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    const admin = getAdmins().find((a) => a.id === id) ?? null
    if (admin) {
      // Sliding expiry: refresh timestamp on activity
      localStorage.setItem(SESSION_KEY, JSON.stringify({ id, ts: Date.now() }))
    }
    return admin
  } catch {
    return null
  }
}

export function logoutAdmin() {
  localStorage.removeItem(SESSION_KEY)
  clearAttemptState()
}

// ── CRUD: Projects ────────────────────────────────────────────────────
export function getProjects(): Project[] {
  try {
    return JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

export function createProject(data: Omit<Project, 'id' | 'createdAt'>): Project {
  const projects = getProjects()
  const p: Project = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
  projects.unshift(p)
  saveProjects(projects)
  return p
}

export function updateProject(id: string, data: Omit<Project, 'id' | 'createdAt'>) {
  const projects = getProjects()
  const idx = projects.findIndex((p) => p.id === id)
  if (idx !== -1) {
    projects[idx] = { ...projects[idx], ...data }
    saveProjects(projects)
  }
}

export function deleteProject(id: string) {
  saveProjects(getProjects().filter((p) => p.id !== id))
}

// ── Partnership ───────────────────────────────────────────────────────
export interface Partnership {
  id: string
  orgName: string
  partnerName: string
  logoUrl: string
  description: string
  redirectUrl: string
  createdAt: string
}

const PARTNERSHIPS_KEY = 'synora_partnerships'

export function getPartnerships(): Partnership[] {
  try {
    return JSON.parse(localStorage.getItem(PARTNERSHIPS_KEY) || '[]')
  } catch {
    return []
  }
}

export function savePartnerships(list: Partnership[]) {
  localStorage.setItem(PARTNERSHIPS_KEY, JSON.stringify(list))
}

export function createPartnership(data: Omit<Partnership, 'id' | 'createdAt'>): Partnership {
  const list = getPartnerships()
  const p: Partnership = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
  list.unshift(p)
  savePartnerships(list)
  return p
}

export function updatePartnership(id: string, data: Omit<Partnership, 'id' | 'createdAt'>) {
  const list = getPartnerships()
  const idx = list.findIndex((p) => p.id === id)
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...data }
    savePartnerships(list)
  }
}

export function deletePartnership(id: string) {
  savePartnerships(getPartnerships().filter((p) => p.id !== id))
}
