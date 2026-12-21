import { Cangkang, PitaOffline } from '@sahaja/ui'
import { Bell, HelpCircle, Moon, Sun, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { ambilProfilStaf } from '../features/auth/authStore'
import { t } from '../teks'
import { navSamping, navUtama } from './nav'
import { Tautan } from './Tautan'

const kelasIkon =
  'inline-flex size-10 items-center justify-center rounded-full text-text hover:bg-bg transition'

function bacaTemaGelap(): boolean {
  try {
    return localStorage.getItem('sahaja.tema') === 'gelap'
  } catch {
    return false
  }
}

export function CangkangPendamping() {
  const { pathname } = useLocation()
  const profil = ambilProfilStaf()
  const [gelap, setGelap] = useState(bacaTemaGelap)

  useEffect(() => {
    const el = document.documentElement
    if (gelap) {
      el.setAttribute('data-tema', 'gelap')
    } else {
      el.removeAttribute('data-tema')
    }
    try {
      localStorage.setItem('sahaja.tema', gelap ? 'gelap' : 'terang')
    } catch {
      // Abaikan di mode privat.
    }
  }, [gelap])

  const inisial = profil?.name
    ? profil.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('')
    : null

  return (
    <>
      <PitaOffline teks={t('umum.offline')} />
      <Cangkang
        lebar="penuh"
        merek={
          <span className="inline-flex items-center gap-1 desktop:gap-2.5 text-body-strong font-bold text-text">
            <img
              src={`${import.meta.env.BASE_URL}aset/logo-sahaja.png`}
              alt="Logo SAHAJA"
              className="size-8 shrink-0 rounded-lg object-contain"
            />
            <span className="leading-tight desktop:whitespace-nowrap">{t('aplikasi.nama')}</span>
          </span>
        }
        navUtama={navUtama}
        navSamping={navSamping}
        jalurAktif={pathname}
        Tautan={Tautan}
        kunciSimpan="sahaja.pendamping.sidebar_ciut"
        label={{
          navUtama: t('cangkang.nav_utama'),
          ciutkan: t('cangkang.ciutkan'),
          bentangkan: t('cangkang.bentangkan'),
          lompatKeIsi: t('cangkang.lompat'),
        }}
        aksiAtas={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGelap((g) => !g)}
              aria-label={gelap ? 'Aktifkan mode terang' : 'Aktifkan mode malam'}
              title={gelap ? 'Mode Terang' : 'Mode Malam'}
              className={kelasIkon}
            >
              {gelap ? (
                <Sun aria-hidden className="size-5" />
              ) : (
                <Moon aria-hidden className="size-5" />
              )}
            </button>
            <Tautan href="/bantuan" className={kelasIkon} title="Panduan dan Bantuan">
              <HelpCircle aria-hidden className="size-5" />
              <span className="sr-only">Panduan</span>
            </Tautan>
            <Tautan href="/notifikasi" className={kelasIkon} title={t('cangkang.notifikasi')}>
              <Bell aria-hidden className="size-5" />
              <span className="sr-only">{t('cangkang.notifikasi')}</span>
            </Tautan>
            <Tautan
              href="/akun"
              title={profil ? `${profil.name} (${profil.email})` : 'Masuk Akun Staf'}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1E40AF] text-small font-bold text-on-primary shadow-sm transition hover:opacity-90"
            >
              <span style={{ color: '#FFFFFF' }}>
                {inisial ? inisial : <User aria-hidden className="size-5" />}
              </span>
              <span className="sr-only">{t('cangkang.akun')}</span>
            </Tautan>
          </div>
        }
      >
        <Outlet />
      </Cangkang>
    </>
  )
}
