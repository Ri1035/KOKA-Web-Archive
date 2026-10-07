/**
 * logger.js — 运行日志与错误日志
 *
 * 级别（数值越大越严重，低于设置级别的日志会被丢弃）：
 *   debug  调试细节（逐帧/逐系统耗时、参数）
 *   info   关键流程（启动、资源载入、关卡开始、拾取、结算、暂停恢复）
 *   warn   可疑但不致命（性能降级、回退方案、资源缺失）
 *   error  异常与错误（捕获 window.onerror / unhandledrejection）
 *
 * 存放位置（浏览器环境无法直接写磁盘，因此三层落地）：
 *   1) 内存环形缓冲：默认最近 400 条，可随时 `__logDump()` 查看
 *   2) localStorage 持久化：键 `pastoral-scene:logs`，保存最近 120 条，刷新/关闭后仍在
 *   3) 控制台：按级别输出（debug 在非调试模式下折叠到 console.debug）
 *   导出文件：`__logDump()` 或 `logger.download()` 会生成 pastoral-scene-log-<时间戳>.log 并下载
 *
 * 同时提供轻量计时器 `logger.time(tag)`，用于关键路径耗时统计（配合性能优化验证）。
 */
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 99 };
const PERSIST_KEY = 'pastoral-scene:logs';

export function createLogger(opt = {}) {
  const levelName = opt.level || 'info';
  const capacity = opt.capacity || 400;
  const persistCount = opt.persistCount || 120;
  const mirrorConsole = opt.console !== false;

  let threshold = LEVELS[levelName] ?? LEVELS.info;
  const buffer = [];
  let dropped = 0;
  const listeners = new Set();

  // 从 localStorage 恢复上一次会话的尾部日志（便于排查「关掉页面才出现的问题」）
  let restored = 0;
  try {
    const raw = localStorage.getItem(PERSIST_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        for (const e of arr.slice(-persistCount)) { buffer.push(e); restored++; }
      }
    }
  } catch (e) { /* 隐私模式等场景忽略 */ }

  function persist() {
    try {
      localStorage.setItem(PERSIST_KEY, JSON.stringify(buffer.slice(-persistCount)));
    } catch (e) { /* 配额满等场景忽略 */ }
  }

  function write(level, tag, message, data) {
    const lv = LEVELS[level];
    if (lv == null || lv < threshold) return;
    const entry = {
      t: new Date().toISOString(),
      lv: level,
      tag: tag || 'app',
      msg: String(message ?? ''),
      data: data === undefined ? undefined : safeData(data),
    };
    buffer.push(entry);
    if (buffer.length > capacity) { buffer.shift(); dropped++; }
    if (mirrorConsole) {
      const fn = level === 'error' ? console.error
        : level === 'warn' ? console.warn
          : level === 'debug' ? console.debug : console.info;
      fn(`[${entry.tag}] ${entry.msg}`, entry.data === undefined ? '' : entry.data);
    }
    for (const fn of listeners) { try { fn(entry); } catch (e) { /* 监听器异常不影响日志 */ } }
    if (level === 'error' || buffer.length % 25 === 0) persist();
  }

  function safeData(d) {
    try {
      if (d instanceof Error) return { name: d.name, message: d.message, stack: d.stack };
      if (typeof d === 'number') return Math.round(d * 1000) / 1000;
      if (ArrayBuffer.isView(d) || d instanceof ArrayBuffer) return '[二进制数据]';
      return d;
    } catch (e) {
      return '[无法序列化的数据]';
    }
  }

  const logger = {
    level: levelName,
    setLevel(name) {
      if (LEVELS[name] == null) return;
      levelName = name; threshold = LEVELS[name]; logger.level = name;
    },
    debug: (tag, msg, data) => write('debug', tag, msg, data),
    info: (tag, msg, data) => write('info', tag, msg, data),
    warn: (tag, msg, data) => write('warn', tag, msg, data),
    error: (tag, msg, data) => write('error', tag, msg, data),

    /** 计时：const stop = logger.time('启动'); ... stop(); 会输出一条 info 级别的耗时日志 */
    time(tag) {
      const t0 = performance.now();
      let done = false;
      return (extra) => {
        if (done) return -1;
        done = true;
        const ms = performance.now() - t0;
        write('info', tag, `耗时 ${ms.toFixed(1)}ms`, extra === undefined ? undefined : { ms: +ms.toFixed(1), ...extra });
        return ms;
      };
    },

    /** 订阅日志（可用于把日志转发到 HUD 或上报） */
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    /** 取最近 n 条 */
    tail(n = 100) { return buffer.slice(-n); },

    /** 导出为文本（浏览器下载） */
    download() {
      const text = buffer.map((e) => `${e.t} [${e.lv.toUpperCase()}] [${e.tag}] ${e.msg}${e.data !== undefined ? ' ' + JSON.stringify(e.data) : ''}`).join('\n');
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pastoral-scene-log-${new Date().toISOString().replace(/[:.]/g, '-')}.log`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return text;
    },

    clear() { buffer.length = 0; persist(); },
    stats() { return { count: buffer.length, dropped, restored, level: levelName, key: PERSIST_KEY }; },
  };

  // 全局异常兜底
  if (opt.captureGlobal !== false) {
    window.addEventListener('error', (e) => {
      logger.error('window', e.message, { file: e.filename, line: e.lineno, col: e.colno, stack: e.error?.stack });
      persist();
    });
    window.addEventListener('unhandledrejection', (e) => {
      logger.error('promise', '未处理的 Promise 拒绝', { reason: String(e.reason?.message || e.reason), stack: e.reason?.stack });
      persist();
    });
    window.addEventListener('beforeunload', () => persist());
  }

  if (restored > 0) write('debug', 'logger', `已恢复上次会话日志 ${restored} 条`);

  return logger;
}