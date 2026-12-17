// ===== ตั้งค่าเกม =====
// วาง URL ของ Web App จาก Google Apps Script ไว้ในเครื่องหมายคำพูดด้านล่าง
// ถ้าเว้นว่างไว้ เกมยังเล่นได้ แต่จะบันทึกความคืบหน้าไว้ในเครื่องเท่านั้น
window.GAME_CONFIG = {
  API_URL:"https://script.google.com/macros/s/AKfycbyfCHOOG_PB8do42DyBiMg0GClkMUMaoqD2L3VK4oMme8yF6rtKkk9O0Wiq8oAMP95S/exec",
  SCHOOL_NAME: "โรงเรียนวัดเชิงท่า",
  GROW_SPEED: 1   // 1 = ปกติ, 2 = ผักโตเร็วขึ้น 2 เท่า (เหมาะกับคาบเรียนสั้น)
};
