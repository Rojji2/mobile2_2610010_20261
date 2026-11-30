# Testing Guide - Modul 12: Update Profil, Ganti Password, Upload Foto WebP

## Status Implementasi
✅ **Backend Laravel** - ProfilePhotoService, ProfileController, routes
✅ **Frontend React Native** - profil.tsx dengan fitur lengkap
✅ **Auto-refresh** - useFocusEffect di home.tsx dan profil.tsx

## Servers Running
- **Laravel Backend**: http://0.0.0.0:8000
- **Expo Frontend**: exp://192.168.100.166:8081

## Cara Testing

### 1. Upload Foto Profil
**Langkah:**
1. Buka aplikasi di Expo Go
2. Login dengan akun valid
3. Navigasi ke tab **Profil**
4. Tap tombol **Kamera** atau **Galeri**
5. Pilih/ambil foto (maks 5 MB)
6. Foto akan otomatis di-crop 1:1 dan dikonversi ke WebP 512px di server

**Expected Result:**
- Alert "Berhasil" muncul
- Foto muncul di avatar profil
- File .webp tersimpan di `d:/mobile 2/RojiApi/storage/app/public/profiles/`
- Nama user tetap tampil di home.tsx saat pindah tab

**Error Handling:**
- Jika file > 5MB: Alert "Ukuran Foto Terlalu Besar"
- Jika bukan gambar: Laravel return error 422 "File harus berupa gambar"
- Jika permission ditolak: Alert "Izin Kamera/Galeri Ditolak"

---

### 2. Update Data Profil
**Langkah:**
1. Di tab Profil, pastikan tab **Data Profil** aktif (default)
2. Edit field **Nama Lengkap**, **Alamat Email**, atau **Nomor HP**
3. Tap tombol **Simpan Perubahan Profil**

**Expected Result:**
- Alert "Berhasil" dengan pesan dari server
- Nama/email/no_hp terupdate di card header
- Saat pindah ke tab Home, nama otomatis sinkron (useFocusEffect)
- Data tersimpan di database Laravel

**Error Handling:**
- Jika field kosong: Alert "Input Belum Lengkap"
- Jika email invalid: Laravel return error 422 "Email harus valid"
- Jika email sudah dipakai user lain: Laravel return error 422 "Email sudah terdaftar"

---

### 3. Ganti Kata Sandi
**Langkah:**
1. Di tab Profil, tap tab **Ganti Sandi**
2. Isi **Kata Sandi Saat Ini** (current password)
3. Isi **Kata Sandi Baru** (min 6 karakter)
4. Isi **Konfirmasi Kata Sandi Baru** (harus sama)
5. Tap tombol **Perbarui Kata Sandi**

**Expected Result:**
- Alert "Berhasil" dengan pesan dari server
- Form password otomatis di-clear
- Password tersimpan dengan bcrypt hash di database
- User bisa logout dan login dengan password baru

**Error Handling:**
- Jika field kosong: Alert "Input Belum Lengkap"
- Jika password < 6 karakter: Alert "Kata Sandi Lemah"
- Jika konfirmasi tidak cocok: Alert "Konfirmasi Tidak Cocok"
- Jika current_password salah: Laravel return error 422 "Kata sandi saat ini salah"

---

### 4. Auto-Refresh Home Screen
**Langkah:**
1. Login ke aplikasi
2. Perhatikan nama user di home.tsx: "Halo, {nama}!"
3. Pindah ke tab Profil
4. Update nama profil, misal dari "John Doe" jadi "Jane Doe"
5. Simpan perubahan
6. Pindah kembali ke tab Home

**Expected Result:**
- Nama di home.tsx langsung berubah jadi "Halo, Jane Doe!" tanpa perlu restart app
- Ini karena useFocusEffect memanggil fetchProfileApi() setiap kali tab aktif

---

## File yang Dimodifikasi

### Backend Laravel (d:/mobile 2/RojiApi)
1. `app/Services/ProfilePhotoService.php` - Service untuk crop, resize, konversi WebP
2. `app/Http/Controllers/Api/ProfileController.php` - 3 method: updateProfile, updatePassword, updatePhoto
3. `routes/api.php` - 3 route baru:
   - PUT /api/profile
   - PUT /api/profile/password
   - POST /api/profile/photo

### Frontend React Native (d:/mobile 2/rojimobile)
1. `app.json` - Plugin expo-image-picker dengan permissions
2. `src/config/api.ts` - API_ORIGIN, endpoint constants, getStorageImageUrl()
3. `src/services/authService.ts` - 5 fungsi baru:
   - fetchProfileApi()
   - updateProfileApi()
   - updatePasswordApi()
   - uploadProfilePhotoApi()
   - updateStoredUser()
4. `src/styles/tabStyles.ts` - 15+ style baru untuk profil screen
5. `src/app/(tabs)/profil.tsx` - Complete rewrite dengan camera/gallery/forms
6. `src/app/(tabs)/home.tsx` - useEffect → useFocusEffect

---

## Troubleshooting

### Error: "fetch failed: java.net.ConnectException"
**Penyebab:** Frontend tidak bisa akses Laravel backend

**Solusi:**
1. Pastikan Laravel running: `cd "d:/mobile 2/RojiApi" ; php artisan serve --host=0.0.0.0 --port=8000`
2. Cek IP address WiFi dengan: `ipconfig`
3. Update `API_ORIGIN` di `src/config/api.ts` dengan IP WiFi Anda (bukan localhost/127.0.0.1)
4. Restart Expo: `cd "d:/mobile 2/rojimobile" ; npx expo start --clear`

Contoh:
```typescript
export const API_ORIGIN = "http://192.168.100.166:8000"; // ← Gunakan IP WiFi Anda
```

### Error: "Unsupported FormDataPart implementation"
**Penyebab:** Expo SDK 58+ tidak support format lama untuk FormData image upload

**Solusi (sudah diimplementasikan di profil.tsx):**
```typescript
const formData = new FormData();
if (Platform.OS === "web") {
    const blob = await fetch(asset.uri).then(r => r.blob());
    formData.append("foto", blob, fileName || "photo.jpg");
} else {
    formData.append("foto", {
        uri: asset.uri,
        name: fileName || "photo.jpg",
        type: mimeType || "image/jpeg",
    } as any);
}
```

### Error: "Call to undefined function Intervention\Image\imagecreatefromwebp"
**Penyebab:** PHP GD extension tidak support WebP

**Solusi:**
1. Install/enable GD dengan WebP support
2. Atau gunakan Imagick: `composer require intervention/image-imagick`
3. Update config: `php artisan vendor:publish --provider="Intervention\Image\ImageServiceProviderLaravelRecent"`

### Error: Laravel return 422 "The foto field is required"
**Penyebab:** FormData tidak terkirim dengan benar, atau route salah (PUT instead of POST)

**Solusi:**
- Pastikan endpoint adalah **POST** (bukan PUT): `POST /api/profile/photo`
- Pastikan header `Content-Type: multipart/form-data` ditambahkan oleh fetch
- Cek di `ProfileController.php` validasi foto: `'foto' => 'required|image|max:5120'`

---

## Verifikasi Database
Cek perubahan data di database Laravel:

```sql
-- Cek user yang baru update profil
SELECT id, name, email, no_hp, foto, updated_at 
FROM users 
ORDER BY updated_at DESC 
LIMIT 5;

-- Cek file foto yang ter-upload
-- File akan tersimpan di: d:/mobile 2/RojiApi/storage/app/public/profiles/
-- Format nama: user_1_1706080000.webp (user_id + timestamp)
```

---

## Checklist Testing

- [ ] Upload foto dari kamera → Berhasil, foto tampil di profil
- [ ] Upload foto dari galeri → Berhasil, foto tampil di profil
- [ ] File foto .webp tersimpan di `storage/app/public/profiles/`
- [ ] Update nama/email/no_hp → Berhasil, alert "Berhasil" muncul
- [ ] Data profil tersimpan di database users table
- [ ] Ganti password dengan current_password valid → Berhasil
- [ ] Ganti password dengan current_password salah → Alert error
- [ ] Password baru < 6 karakter → Alert "Kata Sandi Lemah"
- [ ] Konfirmasi password tidak cocok → Alert "Konfirmasi Tidak Cocok"
- [ ] Pindah dari Profil ke Home → Nama user otomatis sync
- [ ] Logout dari profil screen → Redirect ke /login

---

## API Endpoints Summary

### GET /api/profile
**Headers:** `Authorization: Bearer {token}`
**Response:**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "no_hp": "081234567890",
    "foto": "profiles/user_1_1706080000.webp"
  }
}
```

### PUT /api/profile
**Headers:** `Authorization: Bearer {token}`, `Content-Type: application/json`
**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "no_hp": "089876543210"
}
```
**Response:**
```json
{
  "message": "Profil berhasil diperbarui.",
  "user": { ... }
}
```

### PUT /api/profile/password
**Headers:** `Authorization: Bearer {token}`, `Content-Type: application/json`
**Body:**
```json
{
  "current_password": "oldpass123",
  "password": "newpass456",
  "password_confirmation": "newpass456"
}
```
**Response:**
```json
{
  "message": "Kata sandi berhasil diperbarui."
}
```

### POST /api/profile/photo
**Headers:** `Authorization: Bearer {token}`, `Content-Type: multipart/form-data`
**Body:** FormData dengan field `foto` (file image)
**Response:**
```json
{
  "message": "Foto profil berhasil diperbarui.",
  "user": {
    "id": 1,
    "foto": "profiles/user_1_1706080000.webp",
    ...
  }
}
```

---

## Success Criteria
✅ Semua 4 fitur berfungsi tanpa error
✅ Foto tersimpan sebagai .webp 512px di storage/app/public/profiles/
✅ Auto-refresh nama user di home.tsx saat pindah tab
✅ Error handling lengkap dengan alert user-friendly
✅ Validasi MIME ketat di server (double check fileinfo + MIME type)

---

**Tanggal:** 23 November 2026
**Status:** ✅ Implementation Complete - Ready for Testing
