/* =====================================================================
 * 【安全儲存層 SafeStorage + 跨瀏覽器 Canvas roundRect 相容處理】
 * 負責安全讀寫 localStorage，避免無痕模式或空間已滿時程式崩潰。
 * ===================================================================== */
const SafeStorage = {
  _memory: {},
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (err) {
      return this._memory[key] ?? null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      this._memory[key] = String(value);
    }
  },
  removeItem(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      delete this._memory[key];
    }
  }
};

// 舊版瀏覽器 CanvasRenderingContext2D.prototype.roundRect 相容補丁
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const radius = typeof r === 'number' ? Math.min(r, w / 2, h / 2) : 0;
    this.beginPath();
    this.moveTo(x + radius, y);
    this.arcTo(x + w, y, x + w, y + h, radius);
    this.arcTo(x + w, y + h, x, y + h, radius);
    this.arcTo(x, y + h, x, y, radius);
    this.arcTo(x, y, x + w, y, radius);
    this.closePath();
    return this;
  };
}