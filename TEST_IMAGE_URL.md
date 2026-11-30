# Test Image Loading dari Railway

## Cara Test di Browser:

### 1. Buka Railway Console
```
https://railway.app/dashboard
```

### 2. Test Storage Path
Buka di browser:
```
https://laravel120261-production.up.railway.app/storage/profile-photos/sample.webp
```

### 3. Test Health Check API
```
https://laravel120261-production.up.railway.app/api/health/extensions
```

## Expected Response dari Health API:
```json
{
  "php_version": "8.4.x",
  "extensions": {
    "gd": true,
    "exif": true,
    "webp_support": true
  },
  "all_ok": true
}
```

## Jika Foto Tidak Muncul - Kemungkinan Masalah:

### 1. Storage Link Belum Dibuat di Railway
Railway tidak otomatis membuat storage link. Solusi:
- Login ke Railway Console
- Jalankan: `php artisan storage:link`

### 2. File Permission Issue
Railway filesystem mungkin read-only. Cek:
```bash
ls -la storage/app/public
ls -la public/storage
```

### 3. URL Path Salah
Cek response API `/api/profile`:
```json
{
  "user": {
    "foto": "profile-photos/XXX.webp"  // ✅ BENAR (tanpa /storage)
    "foto": "/storage/profile-photos/XXX.webp"  // ❌ SALAH
  }
}
```

### 4. CORS Issue
Jika error CORS, tambah domain di `config/cors.php`:
```php
'allowed_origins' => ['*'],
```

## Debug Steps:

1. **Restart Expo dengan cache clear:**
   ```bash
   cd rojimobile
   npm start -- --clear
   ```

2. **Check Console Log** di Expo untuk melihat:
   ```
   DEBUG FOTO: { userFoto: "profile-photos/xxx.webp", photoUrl: "https://..." }
   IMAGE LOADED: https://...
   ```

3. **Test URL Langsung** di browser - copy photoUrl dari console

4. **Jika 404**, berarti storage link belum ada di Railway
