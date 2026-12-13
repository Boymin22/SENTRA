/* Pengaturan akun, identitas login, tema, dan modal logout. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import { escapeHtmlText } from "./models-nav.js";

        /**
         * Simpan username & password baru ke tabel `users`.
         *
         * Dulu fungsi ini hanya mengubah `appState.credentials` di memori lalu
         * menampilkan "berhasil disimpan". Database tidak tersentuh, sehingga
         * password login tetap yang lama. Sekarang penyimpanan dilakukan lewat
         * endpoint /api/auth/credentials yang memverifikasi password lama.
         */
        async function saveCredentialsSettings(event) {
            event.preventDefault();
            const usernameInput = document.getElementById('settingUsername');
            const lamaInput = document.getElementById('settingPasswordLama');
            const baruInput = document.getElementById('settingPassword');
            if (!usernameInput || !lamaInput || !baruInput) return;

            const username = usernameInput.value.trim();
            const passwordLama = lamaInput.value;
            const passwordBaru = baruInput.value;

            if (!username || !passwordLama || !passwordBaru) {
                showToast('Username, password lama, dan password baru wajib diisi.');
                return;
            }

            if (passwordBaru.length < 6) {
                showToast('Password baru minimal 6 karakter.');
                return;
            }

            const api = window.sentraApi;
            if (!api || typeof api.changeCredentials !== 'function') {
                showToast('Sistem belum siap menyimpan. Muat ulang halaman (Ctrl+F5).');
                return;
            }

            try {
                const hasil = await api.changeCredentials({
                    username,
                    passwordLama,
                    passwordBaru
                });

                // Nama di sidebar ikut berubah supaya petugas melihat hasilnya.
                const sidebarUser = document.getElementById('sidebarUsernameDisplay');
                if (sidebarUser && hasil && hasil.user && hasil.user.username) {
                    sidebarUser.innerText = hasil.user.username;
                }

                lamaInput.value = '';
                baruInput.value = '';

                showToast('Username dan password berhasil diperbarui. Gunakan saat login berikutnya.');
            } catch (err) {
                showToast((err && err.message) || 'Gagal menyimpan kredensial baru.');
            }
        }

        function saveLoginTextSettings(event) {
            event.preventDefault();
            appState.loginContent.heading = document.getElementById('settingLoginHeading').value.trim();
            appState.loginContent.desc = document.getElementById('settingLoginDesc').value.trim();

            document.getElementById('displayLoginHeading').innerText = appState.loginContent.heading;
            document.getElementById('displayLoginDesc').innerText = appState.loginContent.desc;

            showToast('Teks halaman login berhasil disimpan.');
        }

        function setColorTheme(theme) {
            appState.colorTheme = theme;
            const cardLight = document.getElementById('cardThemeLight');
            const cardDark = document.getElementById('cardThemeDark');
            const checkLight = document.getElementById('checkThemeLight');
            const checkDark = document.getElementById('checkThemeDark');
            const badgeLabel = document.getElementById('activeThemeBadgeLabel');

            if (theme === 'dark') {
                document.body.classList.add('theme-dark');
                if (cardDark) cardDark.className = 'p-3.5 rounded border-2 border-sentra-gold bg-slate-800 text-left transition flex items-center justify-between';
                if (cardLight) cardLight.className = 'p-3.5 rounded border border-slate-700 text-left transition flex items-center justify-between';
                if (checkDark) checkDark.className = 'fa-solid fa-circle-check text-amber-400 text-base';
                if (checkLight) checkLight.className = 'fa-regular fa-circle text-slate-500 text-base';
                if (badgeLabel) badgeLabel.innerText = 'Tema Gelap';
            } else {
                document.body.classList.remove('theme-dark');
                if (cardLight) cardLight.className = 'p-3.5 rounded border-2 border-sentra-red bg-red-50/20 text-left transition flex items-center justify-between';
                if (cardDark) cardDark.className = 'p-3.5 rounded border border-slate-300 text-left transition flex items-center justify-between';
                if (checkLight) checkLight.className = 'fa-solid fa-circle-check text-sentra-red text-base';
                if (checkDark) checkDark.className = 'fa-regular fa-circle text-slate-400 text-base';
                if (badgeLabel) badgeLabel.innerText = 'Tema Terang';
            }
        }

        /* ================================================================= IDENTITAS RESMI (INSTAGRAM / YOUTUBE / WEBSITE)

           Tampil sebagai tautan di bagian bawah halaman login. Petugas
           cukup mengetik username atau URL; alamat lengkapnya dibentuk
           otomatis supaya tidak perlu menghafal format.
           ================================================================= */

        /** Ubah ketikan bebas menjadi URL lengkap yang aman. */
        function normalkanTautan(nilai, jenis) {
            const teks = String(nilai || '').trim();
            if (!teks) return '';
            if (/^https?:\/\//i.test(teks)) return teks;

            const bersih = teks.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
            if (!bersih) return '';

            if (jenis === 'instagram') return `https://instagram.com/${bersih}`;
            if (jenis === 'youtube') {
                // Nama kanal (mengandung spasi) tidak bisa jadi path; pakai
                // pencarian kanal agar tautannya tetap berguna.
                return /\s/.test(bersih)
                    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(bersih)}`
                    : `https://www.youtube.com/@${bersih}`;
            }
            return `https://${bersih}`;
        }

        /** Label yang ditampilkan pada tautan (tanpa protokol). */
        function labelTautan(nilai) {
            return String(nilai || '')
                .replace(/^https?:\/\//i, '')
                .replace(/\/+$/, '');
        }

        /** Gambar tautan identitas resmi di bawah halaman login. */
        function renderLoginIdentity() {
            const bar = document.getElementById('loginIdentityBar');
            const wadah = document.getElementById('loginIdentityLinks');
            if (!bar || !wadah) return;

            const identitas = appState.loginIdentity || {};
            const daftar = [
                {
                    jenis: 'instagram',
                    nilai: identitas.instagram,
                    label: 'Instagram',
                    ikon: 'fa-brands fa-instagram',
                    warna: 'hover:bg-pink-600/20 hover:border-pink-500/60 hover:text-pink-300'
                },
                {
                    jenis: 'youtube',
                    nilai: identitas.youtube,
                    label: 'YouTube',
                    ikon: 'fa-brands fa-youtube',
                    warna: 'hover:bg-red-600/20 hover:border-red-500/60 hover:text-red-300'
                },
                {
                    jenis: 'website',
                    nilai: identitas.website,
                    label: 'Website',
                    ikon: 'fa-solid fa-globe',
                    warna: 'hover:bg-sky-600/20 hover:border-sky-500/60 hover:text-sky-300'
                }
            ].filter(x => String(x.nilai || '').trim());

            if (daftar.length === 0) {
                bar.classList.add('hidden');
                wadah.innerHTML = '';
                return;
            }

            bar.classList.remove('hidden');
            wadah.innerHTML = daftar.map(x => {
                const href = normalkanTautan(x.nilai, x.jenis);
                return `<a href="${escapeHtmlText(href)}" target="_blank" rel="noopener noreferrer"
                    title="${escapeHtmlText(x.label)} — ${escapeHtmlText(labelTautan(x.nilai))}"
                    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-500/60 bg-slate-800/50 text-slate-200 text-[11px] font-medium transition ${x.warna}">
                    <i class="${x.ikon} text-sm"></i>
                    <span>${escapeHtmlText(x.label)}</span>
                    <span class="text-slate-400 hidden sm:inline">${escapeHtmlText(labelTautan(x.nilai))}</span>
                </a>`;
            }).join('');
        }

        /** Simpan identitas resmi dari menu Pengaturan. */
        function saveLoginIdentitySettings(event) {
            event.preventDefault();
            const ambil = (id) => {
                const el = document.getElementById(id);
                return el ? el.value.trim() : '';
            };

            appState.loginIdentity = {
                instagram: ambil('settingLoginInstagram'),
                youtube: ambil('settingLoginYoutube'),
                website: ambil('settingLoginWebsite')
            };

            renderLoginIdentity();

            const api = window.sentraApi;
            if (api && typeof api.saveSettings === 'function') {
                api.saveSettings({
                    login_instagram: appState.loginIdentity.instagram,
                    login_youtube: appState.loginIdentity.youtube,
                    login_website: appState.loginIdentity.website
                })
                    .then(() => showToast('Identitas resmi halaman login tersimpan di database.'))
                    .catch(err => {
                        console.error('[SENTRA] gagal menyimpan identitas login:', err);
                        showToast('Identitas tampil, tetapi gagal disimpan ke database.');
                    });
                return;
            }

            showToast('Identitas resmi halaman login berhasil disimpan.');
        }

        /** Isi kolom Pengaturan dengan identitas yang tersimpan. */
        function isiFormIdentitasLogin() {
            const identitas = appState.loginIdentity || {};
            const pasang = (id, nilai) => {
                const el = document.getElementById(id);
                if (el) el.value = nilai || '';
            };
            pasang('settingLoginInstagram', identitas.instagram);
            pasang('settingLoginYoutube', identitas.youtube);
            pasang('settingLoginWebsite', identitas.website);
        }

        /**
         * Cadangan login LAMA (dipakai hanya bila app-bridge.js gagal dimuat).
         *
         * Versi ini dulu mencocokkan password dengan nilai yang ditulis
         * langsung di kode. Itu berbahaya: bila app-bridge.js gagal dimuat
         * (CDN/jaringan bermasalah), siapa pun bisa masuk memakai password
         * bawaan tersebut tanpa diperiksa ke database.
         *
         * Sekarang cadangan ini MENOLAK login dan memberi tahu petugas,
         * karena verifikasi yang sah hanya bisa dilakukan lewat
         * /api/auth/login (lihat window.handleLogin di sentra-bridge.ts).
         */
        function handleLogin(event) {
            event.preventDefault();
            const alertBox = document.getElementById('loginAlert');
            const alertText = document.getElementById('loginAlertText');
            if (alertBox) alertBox.classList.remove('hidden');
            if (alertText) {
                alertText.innerText =
                    'Sistem belum siap memeriksa login. Muat ulang halaman ini (Ctrl+F5).';
            }
        }

        function openLogoutModal() { document.getElementById('logoutModal').classList.remove('hidden'); }
        function closeLogoutModal() { document.getElementById('logoutModal').classList.add('hidden'); }
        function confirmLogoutBase() {
            closeLogoutModal();
            document.getElementById('mainAppLayout').classList.add('hidden');
            const loginScreen = document.getElementById('loginScreen');
            loginScreen.classList.remove('hidden');
            loginScreen.classList.add('flex');

            // Form login selalu dikosongkan agar tidak ada isian yang tertinggal.
            const loginUser = document.getElementById('loginUsername');
            const loginPass = document.getElementById('loginPassword');
            if (loginUser) loginUser.value = '';
            if (loginPass) loginPass.value = '';

            showToast('Anda telah keluar dari aplikasi.');
        }

        function togglePasswordVisibility(id) {
            const el = document.getElementById(id);
            el.type = el.type === 'password' ? 'text' : 'password';
        }

        function confirmLogout() {
            window.__sentraEditingArchiveId = null;
            if (typeof window.closeArchivePreview === 'function') window.closeArchivePreview();
            confirmLogoutBase();
            const activeBg = (window.__sentraLoginBgPhotos || []).find(p => p.id === window.__sentraActiveLoginBgId);
            if (activeBg && typeof window.applyStaticLoginBackground === 'function') {
                window.applyStaticLoginBackground(activeBg.url);
            }
            window.scrollTo({ top: 0, behavior: 'instant' });
        }

export {
  saveCredentialsSettings, saveLoginTextSettings, setColorTheme,
  normalkanTautan, labelTautan, renderLoginIdentity,
  saveLoginIdentitySettings, isiFormIdentitasLogin, handleLogin,
  openLogoutModal, closeLogoutModal, confirmLogout,
  togglePasswordVisibility,
};
