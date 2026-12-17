/* =====================================================================
 * 【程式啟動入口】
 * 等待 HTML 結構載入完成後，依序啟動 UI 與課堂擴充模組。
 * ===================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  if (typeof QuizUIBridge !== 'undefined' && QuizUIBridge.init) {
    QuizUIBridge.init();
  }
  if (typeof ClassroomExtrasModule !== 'undefined' && ClassroomExtrasModule.init) {
    ClassroomExtrasModule.init();
  }
});