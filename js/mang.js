// KẾT NỐI PHÒNG CHƠI: một WebSocket tới máy chủ (mang.py), tự nối lại khi rớt, tự đo độ trễ. Không biết gì về luật hay hình.
// Luồng: Mang nhận tin → js/view/phong.js (lúc ở phòng) hoặc VanMang trong js/dongbo.js (lúc đang đấu).
const NHO = 'ab_phong';                                                               // phòng đang ở, giữ trong thẻ này để tải lại trang vẫn vào lại được
const doc = () => { try { return JSON.parse(sessionStorage.getItem(NHO)); } catch { return null; } };
const ghi = v => { try { v ? sessionStorage.setItem(NHO, JSON.stringify(v)) : sessionStorage.removeItem(NHO); } catch { /* không lưu được thì thôi */ } };

export class Mang {
  /** nhan(tin): mọi tin của máy chủ. doi(noi): vừa nối được hoặc vừa mất mạng */
  constructor({ nhan, doi }) { this.nhan = nhan; this.doi = doi; this.ws = null; this.noi = false; this.muon = false; this.rtt = []; this.max = 0; this.lan = 0; this.cho = []; this.phong = doc(); }
  get url() { return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/phong`; }
  /** Bắt đầu nối, hoặc nối lại ngay nếu đang chờ */
  mo() {
    this.muon = true; if (this.ws && this.ws.readyState < 2) return; clearTimeout(this.hen); const ws = this.ws = new WebSocket(this.url), toi = () => ws === this.ws;
    this.henMo = setTimeout(() => { if (toi() && ws.readyState === 0) ws.close(); }, 6000);
    ws.onopen = () => { if (!toi()) return ws.close(); this.noi = true; this.lan = 0; this.rtt = []; this.cuoi = performance.now(); if (this.phong) this.gui({ k: 'lai', ...this.phong }); for (const t of this.cho.splice(0)) this.gui(t); this.do(); clearInterval(this.nhip); this.nhip = setInterval(() => this.do(), 1000); this.doi(true); };
    ws.onmessage = e => { if (!toi()) return; this.cuoi = performance.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m.k === 'p') return this.nhanDo(m); if (m.k === 'phong') { this.phong = { ma: m.ma, khoa: m.khoa }; ghi(this.phong); } else if (m.k === 'loi' && m.ma === 'mat') this.quen(); this.nhan(m); };
    ws.onclose = ws.onerror = () => { if (!toi()) return; this.ws = null; clearTimeout(this.henMo); clearInterval(this.nhip); const cu = this.noi; this.noi = false; if (cu || !this.lan) this.doi(false); this.lan++; if (this.muon) this.hen = setTimeout(() => this.mo(), Math.min(4000, 400 * this.lan)); };
  }
  /** Gửi một tin. giu: đang mất mạng thì để dành, nối được sẽ gửi. Trả về false nếu chưa gửi */
  gui(m, giu = false) { if (!this.noi || this.ws?.readyState !== 1) { if (giu) this.cho.push(m); return false; } this.ws.send(JSON.stringify(m)); return true; }
  do() { if (this.noi && performance.now() - this.cuoi > 6000) return this.ngat(); this.gui({ k: 'p', t: Math.round(performance.now()), r: Math.round(this.tre) }); }      // sáu giây không nghe gì: coi như rớt, nối lại ngay
  nhanDo(m) { this.rtt.push(performance.now() - m.t); if (this.rtt.length > 12) this.rtt.shift(); this.max = Math.max(m.m || 0, this.tre); }
  /** Độ trễ khứ hồi của máy này: lấy mức 75% trong 12 lần đo gần nhất, để một lần đứng hình không làm phím trễ theo */
  get tre() { const a = [...this.rtt].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * 0.75))] : 60; }
  /** Bỏ kết nối này nhưng vẫn giữ phòng (thẻ bị ẩn, mạng treo). Trang còn hiện thì tự nối lại */
  ngat(lai = true) { const w = this.ws; this.muon = lai; clearTimeout(this.hen); if (w) { w.onclose(); this.ws = null; w.close(); } }
  quen() { this.phong = null; this.cho = []; ghi(null); }
  /** Rời phòng hẳn */
  roi() { this.gui({ k: 'roi' }); this.quen(); this.ngat(false); }
}
/** Số khung nên để dành cho phím đi đường (1 khung = 1/30 giây): trễ lớn nhất trong phòng cộng một chút dao động */
export const khungTre = (ms, hlv) => Math.max(hlv ? 5 : 2, Math.min(12, Math.ceil((ms + 12) / 33.4) + 1));
