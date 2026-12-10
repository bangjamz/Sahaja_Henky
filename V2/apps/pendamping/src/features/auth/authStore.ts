export interface PeranStaf {
  id: number
  role: string
  scope_type: string
  scope_id: number | null
}

export interface ProfilStaf {
  id: number
  name: string
  email: string
  roles: PeranStaf[]
  is_super_admin: boolean
  is_researcher: boolean
}

const KUNCI_TOKEN = 'sahaja.staf.token'
const KUNCI_PROFIL = 'sahaja.staf.profil'

export function ambilTokenStaf(): string | null {
  try {
    return localStorage.getItem(KUNCI_TOKEN)
  } catch {
    return null
  }
}

export function ambilProfilStaf(): ProfilStaf | null {
  try {
    const raw = localStorage.getItem(KUNCI_PROFIL)
    return raw ? (JSON.parse(raw) as ProfilStaf) : null
  } catch {
    return null
  }
}

export function simpanSesiStaf(token: string, profil: ProfilStaf): void {
  try {
    localStorage.setItem(KUNCI_TOKEN, token)
    localStorage.setItem(KUNCI_PROFIL, JSON.stringify(profil))
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser.
  }
}

export function hapusSesiStaf(): void {
  try {
    localStorage.removeItem(KUNCI_TOKEN)
    localStorage.removeItem(KUNCI_PROFIL)
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser.
  }
}

export function headerAuthStaf(): Record<string, string> {
  const token = ambilTokenStaf()
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}
