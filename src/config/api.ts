// CARA UPDATE IP:
// 1. Di laptop, jalankan: ipconfig
// 2. Copy IPv4 Address yang BUKAN 172.x.x.x (itu virtual adapter)
// 3. Ganti IP di bawah dengan IP laptop Anda
//
// PENTING:
// - Jalankan BUKA_FIREWALL_PORT_8000.bat sebagai Administrator (1 kali saja)
// - Jalankan Laravel: php artisan serve --host=0.0.0.0 --port=8000
//   (HARUS pakai --host=0.0.0.s0, JANGAN tanpa flag ini!)
//


export const API_BASE_URL = "http://192.168.100.166:8000/api";

export const API_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/login`,
  REGISTER: `${API_BASE_URL}/register`,
  PROFILE: `${API_BASE_URL}/profile`,
  LOGOUT: `${API_BASE_URL}/logout`,
};
