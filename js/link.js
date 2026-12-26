/* الحوار الحر في النسخة المستقلة: اللاعب يضيف مفتاح Claude API الخاص به إن أراد.
   المفتاح يبقى في متصفحه، ويُرسل إلى api.anthropic.com فقط. لا تكتب مفتاحك أنت هنا أبدًا. */
const LINK = (() => {
  const API = 'https://api.anthropic.com/v1/', MODELS = { 'claude-haiku-5-5': 'سريع وأوفر (Haiku)', 'claude-sonnet-5-6': 'ردود أغنى وأعلى كلفة (Sonnet)' };
  const box = n => { try { return window[n]; } catch { return null; } }, get = k => { for (const n of ['sessionStorage', 'localStorage']) try { const v = box(n).getItem('hams-' + k); if (v) return v; } catch {} return mem[k] || ''; }, mem = {};
  const put = (k, v, keep) => { mem[k] = v; for (const n of ['sessionStorage', 'localStorage']) try { box(n).removeItem('hams-' + k); } catch {} if (v) try { box(keep ? 'localStorage' : 'sessionStorage').setItem('hams-' + k, v); } catch {} };
  const kept = () => { try { return !!localStorage.getItem('hams-key'); } catch { return false; } };
  const head = key => ({ 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' });
  const str = { type: 'string' }, schema = verdict => { const p = { say: str, used: { type: 'array', items: str }, trust: { type: 'integer' }, kind: { type: 'string', enum: [...Object.keys(AI_KINDS), 'none'] }, about: str, go: str, bye: { type: 'boolean' }, memo: str, ...(verdict ? { verdict: { type: 'string', enum: ['useful', 'excuse', 'wasted'] } } : {}) }; return { type: 'object', properties: p, required: Object.keys(p), additionalProperties: false }; };
  const fail = (code, text = '') => Object.assign(Error(code), { code, text });
  async function check(res) {
    if (res.ok) return; let m = ''; try { m = (await res.json()).error.message || ''; } catch {}
    throw fail(res.status === 401 || res.status === 403 ? 'bad_key' : /credit|billing/i.test(m) || res.status === 402 ? 'no_credit' : res.status === 429 ? 'rate_limited' : res.status === 404 ? 'bad_key' : 'failed', m);
  }
  const req = async (path, o) => { let r; try { r = await fetch(API + path, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', ...o }); } catch (e) { throw fail(e.name === 'AbortError' ? 'cancelled' : 'offline'); } await check(r); return r; };
  /* الدالة نفسها التي تستعملها اللعبة داخل Claude، فلا يتغير شيء في بقية الكود */
  const make = (key, model) => ({
    async json(prompt, { signal, onText } = {}) {
      const res = await req('messages', { method: 'POST', signal, headers: head(key), body: JSON.stringify({ model, max_tokens: 2000, stream: true, messages: [{ role: 'user', content: prompt }], output_config: { effort: 'low', format: { type: 'json_schema', schema: schema(prompt.includes('"verdict"')) } } }) });
      const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', stop = '';
      try {
        for (;;) {
          const { done, value } = await rd.read(); buf += done ? dec.decode() + '\n' : dec.decode(value, { stream: true }); const L = buf.split('\n'); buf = L.pop();
          for (const l of L) {
            if (!l.startsWith('data:')) continue; const e = JSON.parse(l.slice(5));
            if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') { text += e.delta.text; onText && onText({ text }); }
            else if (e.type === 'message_delta') stop = e.delta.stop_reason || stop; else if (e.type === 'error') throw fail(e.error && e.error.type === 'rate_limit_error' ? 'rate_limited' : 'failed');
          }
          if (done) break;
        }
      } catch (e) { throw e.code && typeof e.code === 'string' ? e : fail(e.name === 'AbortError' ? 'cancelled' : 'offline'); }
      if (stop === 'refusal') throw fail('failed'); try { return JSON.parse(text); } catch { throw fail('invalid_json', text); }
    }
  });
  const SAY = { bad_key: 'هذا المفتاح غير صحيح أو أُلغي. انسخه من جديد.', no_credit: 'المفتاح صحيح، لكن رصيد حسابك لا يكفي.', rate_limited: 'وصلت إلى حد الاستخدام مؤقتًا. جرّب بعد قليل.', offline: 'تعذّر الاتصال. تحقق من الإنترنت.', failed: 'لم تنجح المحاولة. جرّب بعد قليل.' };
  const model = () => MODELS[get('model')] ? get('model') : 'claude-haiku-5-5', current = () => get('key') ? make(get('key'), model()) : null;
  const test = async (key, m) => { await req('models/' + m, { headers: head(key) }); };
  let onChange = () => {}, last = null; const $ = id => document.getElementById(id);
  const state = (t, bad) => { $('kState').textContent = t; $('kState').classList.toggle('bad', !!bad); };
  const draw = () => { const on = !!get('key'); $('bLink').textContent = on ? 'الحوار الحر مفعّل: الإعدادات' : 'عندك مفتاح Claude API؟ فعّل الحوار الحر'; $('kDel').hidden = !on; $('kText').placeholder = on ? 'مفتاح محفوظ. الصق غيره لتغييره' : 'sk-ant-…'; };
  const close = () => { $('key').hidden = true; $('kText').value = ''; last && last.focus(); };
  function open(msg) { last = document.activeElement; $('key').hidden = false; $('kKeep').checked = kept(); $('kModel').value = model(); draw(); state(msg || (get('key') ? 'الحوار الحر مفعّل.' : ''), !!msg); $('kText').focus(); }
  function init(f) {
    onChange = f; $('kModel').innerHTML = Object.entries(MODELS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
    for (const id of ['bLink', 'bKey']) { $(id).hidden = false; $(id).onclick = () => open(); } $('kClose').onclick = close;
    $('kDel').onclick = () => { put('key', ''); draw(); state('حُذف المفتاح من هذا الجهاز.'); onChange(null); };
    $('kForm').onsubmit = async e => {
      e.preventDefault(); const k = $('kText').value.trim() || get('key'), m = $('kModel').value, b = $('kSave'); if (!k) return state('الصق المفتاح أولًا.', true);
      b.disabled = true; state('أختبر المفتاح…'); try { await test(k, m); put('key', k, $('kKeep').checked); put('model', m, true); $('kText').value = ''; draw(); state('نجح! تحدّث مع أي زميل بكلماتك.'); onChange(current()); } catch (e) { state(SAY[e.code] || SAY.failed, true); } finally { b.disabled = false; if (!$('key').hidden && document.activeElement === document.body) b.focus(); }
    };
    /* ما دامت الشاشة مفتوحة، لا يصل أي زر إلى اللعبة خلفها */
    for (const n of ['keydown', 'keyup']) window.addEventListener(n, e => { if ($('key').hidden) return; e.stopPropagation(); if (n === 'keydown' && e.key === 'Escape') { e.preventDefault(); close(); } }, true); draw(); return current();
  }
  return { init, open, make, SAY };
})();
