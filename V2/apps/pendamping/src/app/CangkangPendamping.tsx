import { Cangkang, PitaOffline } from '@sahaja/ui'
import { Bell, CircleUserRound, HelpCircle } from 'lucide-react'
import { Outlet, useLocation } from 'react-router'
import { ambilProfilStaf } from '../features/auth/authStore'
import { t } from '../teks'
import { navSamping, navUtama } from './nav'
import { Tautan } from './Tautan'

const kelasAksi =
  'inline-flex min-h-touch items-center justify-center gap-2 rounded-button px-3 text-small font-semibold text-text hover:bg-bg'

export function CangkangPendamping() {
  const { pathname } = useLocation()
  const profil = ambilProfilStaf()

  return (
    <>
      <PitaOffline teks={t('umum.offline')} />
      <Cangkang
        lebar="penuh"
        merek={
          <span className="inline-flex items-center gap-2.5 text-body-strong text-text">
            <span className="inline-flex size-8 items-center justify-center rounded-button bg-[#1E40AF] text-small font-bold text-white">
              S
            </span>
            <span>{t('aplikasi.nama')}</span>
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
          <div className="flex items-center gap-1.5">
            <Tautan href="/bantuan" className={kelasAksi} title="Panduan dan Bantuan">
              <HelpCircle aria-hidden className="size-5 text-text-muted" />
              <span className="hidden tablet:inline">Panduan</span>
            </Tautan>
            <Tautan href="/notifikasi" className={kelasAksi}>
              <Bell aria-hidden className="size-5 text-text-muted" />
              <span className="sr-only">{t('cangkang.notifikasi')}</span>
            </Tautan>
            <Tautan
              href="/akun"
              className="inline-flex min-h-touch items-center gap-2 rounded-button border border-border bg-surface px-3 text-small font-semibold text-text hover:bg-bg"
            >
              <CircleUserRound aria-hidden className="size-5 text-[#1E40AF]" />
              <span className="max-w-44 truncate">{profil ? profil.name : 'Masuk Staf'}</span>
            </Tautan>
          </div>
        }
      >
        <Outlet />
      </Cangkang>
    </>
  )
}
