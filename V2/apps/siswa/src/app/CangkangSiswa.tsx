import { Cangkang, PitaOffline } from '@sahaja/ui'
import { Bell, LifeBuoy, Moon, Sun, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { t } from '../teks'
import { navSamping, navUtama } from './nav'
import { Tautan } from './Tautan'

const kelasAksi =
  'inline-flex size-10 items-center justify-center rounded-full text-text hover:bg-bg transition'

function bacaTemaGelap(): boolean {
  try {
    return localStorage.getItem('sahaja.tema') === 'gelap'
  } catch {
    return false
  }
}

export function CangkangSiswa() {
  const { pathname } = useLocation()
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

  return (
    <>
      <PitaOffline teks={t('umum.offline')} />
      <Cangkang
        merek={
          <span className="inline-flex items-center gap-2 text-[23px] font-bold tracking-tight">
            <img
              src={`${import.meta.env.BASE_URL}aset/kuncup.svg`}
              alt=""
              className="size-8 shrink-0 rounded-lg object-contain"
            />
            <span>sahaja</span>
          </span>
        }
        panelKonteks={
          pathname === '/' ? (
            <section>
              <h2 className="text-heading">Melanjutkan kegiatan</h2>
              <p className="mt-4">
                Saat menjawab pertanyaan, tunggu sampai draf tersimpan. Jika koneksi putus,
                lanjutkan di perangkat yang sama.
              </p>
              <p className="mt-4">
                Untuk membuka ulang, sambungkan internet dan masuk dengan akunmu. Pilih Kirim
                jawaban setelah selesai.
              </p>
            </section>
          ) : undefined
        }
        navUtama={navUtama}
        navSamping={navSamping}
        jalurAktif={pathname}
        Tautan={Tautan}
        kunciSimpan="sahaja.siswa.sidebar_ciut"
        label={{
          navUtama: t('cangkang.nav_utama'),
          ciutkan: t('cangkang.ciutkan'),
          bentangkan: t('cangkang.bentangkan'),
          lompatKeIsi: t('cangkang.lompat'),
        }}
        aksiAtas={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setGelap((g) => !g)}
              aria-label={gelap ? 'Aktifkan mode terang' : 'Aktifkan mode malam'}
              title={gelap ? 'Mode Terang' : 'Mode Malam'}
              className={kelasAksi}
            >
              {gelap ? (
                <Sun aria-hidden className="size-5" />
              ) : (
                <Moon aria-hidden className="size-5" />
              )}
            </button>
            <Tautan href="/bantuan" className={kelasAksi}>
              <LifeBuoy aria-hidden className="size-5" />
              <span className="sr-only">{t('cangkang.bantuan')}</span>
            </Tautan>
            <Tautan href="/notifikasi" className={kelasAksi + ' mobile-secondary'}>
              <Bell aria-hidden className="size-5" />
              <span className="sr-only">{t('cangkang.notifikasi')}</span>
            </Tautan>
            <Tautan
              href="/aku"
              title="Akun"
              className="mobile-secondary inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-strong text-on-primary transition hover:opacity-90"
            >
              <User aria-hidden className="size-5" />
              <span className="sr-only">{t('nav.aku')}</span>
            </Tautan>
          </div>
        }
      >
        <Outlet />
      </Cangkang>
    </>
  )
}
