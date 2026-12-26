/* أنماط الأيام: عادات، أو أعذار، أو سلسلة. كل نمط يغيّر طريقة الحل لا النص فقط */
const STAT = ['hand', 'drink', 'pen', 'snack', 'glasses', 'seat', 'commute', 'lift'], DAILY = ['time', 'lunch', 'left'];
Object.assign(VALS, {
  pen: { blue: { c: 'أزرق', s: 'أزرق' }, black: { c: 'أسود', s: 'أسود' }, green: { c: 'أخضر', s: 'أخضر' } },
  snack: { date: { c: 'تمر', s: 'تمر' }, choc: { c: 'شوكولاتة', s: 'شوكولاتة' }, nuts: { c: 'مكسرات', s: 'مكسرات' } },
  glasses: { y: { c: 'بنظارة', s: 'نظارة' }, n: { c: 'بلا نظارة', s: 'بلا نظارة' } },
  seat: { 0: { c: 'الأول قرب النوافذ', s: 'الأول' }, 1: { c: 'الثاني', s: 'الثاني' }, 2: { c: 'الثالث', s: 'الثالث' }, 3: { c: 'الرابع قرب الباب', s: 'الرابع' } },
  lift: { up: { c: 'بالمصعد', s: 'مصعد' }, step: { c: 'على الدرج', s: 'درج' } },
  left: { soon: { c: 'قبل الرابعة', s: 'قبل 4:00' }, on: { c: 'في الخامسة تمامًا', s: '5:00' }, late: { c: 'بعد السابعة', s: 'بعد 7:00' } }
});
Object.assign(ATTR_N, { pen: 'الحبر', snack: 'الوجبة الخفيفة', glasses: 'النظارة', seat: 'الصف', lift: 'المصعد أم الدرج', left: 'مغادرة أمس', alibi: 'المكان وقت الحادثة', src: 'سمعها من' });
POOL.forEach((p, i) => { p.pen = ['blue', 'black', 'green', 'black', 'blue', 'green', 'green', 'blue', 'black', 'blue', 'green', 'black'][(i * 5 + (i >> 3)) % 12]; p.snack = ['date', 'nuts', 'choc', 'choc', 'date', 'nuts', 'nuts'][(i * 3 + (i >> 2)) % 7]; p.lift = [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1][(i * 4 + (i >> 3)) % 11] ? 'up' : 'step'; p.seat = String(Math.floor(i / 6)); });

const WHERE = ['آلة القهوة', 'الطابعة', 'ركن الاستراحة', 'الرفوف', 'الاستقبال'];
/* O ورقة متروكة، وE الحدث، وm الأنماط المناسبة للقضية */
const CASE_N = {
  divorce: { O: 'ورقة عنوان جديد', E: 'مكالمة الشقة', m: ['habits'] },
  resign: { O: 'مسودة استقالة', E: 'طباعة السيرة الذاتية', m: ['habits', 'chain', 'alibi'], w: 'طُبعت السيرة الذاتية' },
  prize: { O: 'قصاصة من لجنة المسابقة', E: 'صرخة الفرح', m: ['habits', 'chain'] },
  cake: { O: 'ورقة تغليف الكعكة', E: 'اختفاء الكعكة', m: ['habits', 'alibi'], w: 'اختفت الكعكة' },
  writer: { O: 'صفحة من الرواية', E: 'إرسال الفصل الجديد', m: ['habits', 'alibi'], w: 'أُرسل الفصل الجديد إلى دار النشر' },
  inspector: { O: 'صفحة من التقرير السري', E: 'إرسال التقرير', m: ['habits', 'alibi'], w: 'أُرسل التقرير السري' },
  gossip: { O: 'ورقة رهانات', E: 'انتشار الإشاعة', m: ['chain', 'habits', 'chain'] },
  dinner: { O: 'قائمة طعام مصححة', E: 'تصحيح القائمة', m: ['habits', 'alibi'], w: 'صُححت قائمة الطعام' },
  lover: { O: 'قصيدة منسية', E: 'ظهور الوردة', m: ['habits', 'chain', 'alibi'], w: 'ظهرت الوردة على المكتب' },
  cat: { O: 'لائحة مشتريات للقطة', E: 'أول مياو', m: ['alibi', 'habits'], w: 'دخلت القطة إلى المكتب' },
  ac: { O: 'ورقة تهديد للمكيّف', E: 'تغيّر الحرارة', m: ['alibi', 'habits'], w: 'تجمّد القفل' }
};
/* نصوص عامة للأدلة، مع المكان الطبيعي لكل دليل */
const GEN = {
  pen: ['{O}، والكتابة بحبر {v}.', ['scene']], snack: ['{O}، وعليها فتات {v}.', ['scene']], hand: [0, ['scene']], drink: [0, ['scene']],
  glasses: ['وقت {E} رأيت ظلًا من بعيد. لم أميّز الوجه، لكنه كان شخصًا {v}.', ['wit', 'talk']], seat: ['وقت {E} سمعت حركة غريبة من جهة الصف {v}.', ['wit', 'talk']],
  lift: ['سمعت همسًا عن {E}، من شخص يصعد {v}. لم أرَ الوجه.', ['wit', 'talk']], left: ['الحارس يقول إن من وراء القصة غادر المبنى أمس {v}.', ['talk', 'wit']],
  commute: [0, ['wit', 'talk']], time: [0, ['talk', 'wit']], lunch: [0, ['talk', 'wit']]
};
/* ظروف اليوم: كل واحد يغيّر شيئًا في اللعب */
const EVENTS = [
  { k: 'half', t: 'نصف دوام', say: 'اليوم نصف دوام! ينتهي كل شيء في الواحدة. اختر أسئلتك بعناية.' },
  { k: 'net', t: 'الإنترنت مقطوع', say: 'الإنترنت مقطوع، والجميع واقف يتحدث. لا أحد يعمل… أكثر من المعتاد.' },
  { k: 'drill', t: 'تدريب إخلاء', say: 'اليوم تدريب إخلاء عند الحادية عشرة. سيترك الجميع مكاتبهم لدقيقة. الأدراج أيضًا.' },
  { k: 'quiet', t: 'يوم الهدوء', say: 'أعلن المدير «يوم الهدوء». لا تجمعات تقريبًا، لكن الناس على مكاتبهم يجيبون أسرع.' },
  { k: 'cheer', t: 'يوم الراتب', say: 'وصل الراتب! الكل في مزاج رائع، وسيدعونك إلى أي حديث.' }
];
const MODE_SAY = {
  habits: 'اليوم نبحث عن شخص من عاداته. قارن الأوراق وما يقوله الناس بما تراه على المكاتب.',
  alibi: 'نعرف الوقت بدقة: {w} أمس عند الثالثة. اسأل كل واحد أين كان ومع من. من لا يذكره رفاقه عنده ما يخفيه.',
  chain: 'الخبر انتقل من شخص إلى آخر، وأول من تكلم هو من نبحث عنه. اسأل: من أخبرك؟ ومتى؟ آخر من سمعها: {x}.'
};
const MODE_N = { habits: 'يوم العادات', alibi: 'يوم الأعذار', chain: 'يوم السلسلة' };
const clockAt = m => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

function makeRound(c, r = Math.random, opt = {}) {
  const N = CASE_N[c.id], modes = N.m.filter(m => m !== opt.last), mode = opt.mode && N.m.includes(opt.mode) ? opt.mode : pickOne(modes.length ? modes : N.m, r);
  const cast = POOL.map((p, i) => ({ ...p, i, color: { n: '', c: p.shirt }, role: 'plain', t: {} })), ok = c.women ? cast.filter(p => p.f) : cast;
  for (const p of cast) for (const k of STAT) p.t[k] = k === 'glasses' ? (p.glasses ? 'y' : 'n') : p[k];
  const same = (p, q, ks) => ks.every(k => q.t[k] === p.t[k]), left = (p, ks, from) => from.filter(q => same(p, q, ks)).length;
  let cul, attrs, daily, liars;
  for (let n = 0; n < 4000 && !cul; n++) {
    if (mode === 'habits') {
      if (n % 25 === 0) { daily = shuffle(DAILY, r).slice(0, r() < .5 ? 2 : 1 + (r() < .7)); const s = shuffle(STAT, r); attrs = [...s.slice(0, 5 - daily.length), ...daily]; }
      for (const p of cast) for (const k of daily) p.t[k] = pickOne(Object.keys(VALS[k]), r);
      cul = shuffle(ok, r).find(p => left(p, attrs, ok) === 1 && attrs.every((a, i) => attrs.slice(i + 1).every(b => left(p, [a, b], ok) > 1)));
    } else {
      attrs = shuffle(STAT, r).slice(0, 3); const s = shuffle(cast, r), L = s.slice(0, 4), p = L[0];
      if (left(p, attrs, L) === 1 && attrs.every(a => left(p, [a], L) > 1) && left(p, attrs, cast) > 1) { cul = p; liars = L; }
    }
  }
  if (!cul) throw Error('no fair round ' + c.id + mode);
  cul.role = 'culprit'; let lastHeard = null;
  if (mode === 'habits') {
    const lie = p => { const k = pickOne(daily, r); p.lie = { k, v: pickOne(Object.keys(VALS[k]).filter(v => v !== p.t[k]), r) }; };
    lie(cul); shuffle(cast.filter(p => p !== cul), r).sort((a, b) => a.honest - b.honest + (r() - .5) * 1.2).slice(0, 5).forEach(lie);
  } else if (mode === 'alibi') {
    daily = ['alibi']; const rest = shuffle(cast.filter(p => !liars.includes(p)), r), spots = shuffle(liars.map((p, i) => i), r);
    rest.forEach((p, i) => p.t.alibi = String(i % 5)); liars.forEach((p, i) => { p.t.alibi = 'x'; p.lie = { k: 'alibi', v: String(spots[i]) }; });
  } else {
    daily = ['src']; const rest = shuffle(cast.filter(p => !liars.includes(p)), r), order = [...liars], first = 600;
    rest.slice(0, 13).forEach((p, i) => { p.t.src = i < 4 ? order[i].id : pickOne(order.slice(-6), r).id; order.push(p); }); rest.slice(13).forEach(p => p.t.src = 'none');
    order.forEach((p, i) => p.at = first + i * 25 + Math.floor(r() * 3) * 5); lastHeard = order.at(-1);
    /* الكاذب ينسب الخبر إلى من سمعه بعده */
    liars.forEach(p => { p.t.src = 'x'; p.lie = { k: 'src', v: pickOne(rest.slice(3, 13), r).id }; });
  }
  const rest = shuffle(cast.filter(p => p !== cul), r), pl = shuffle(PLACES, r), wits = rest.slice(0, 2); let ns = 0, nw = 0;
  const cl = [...attrs]; const clues = cl.map(k => {
    let how = pickOne(GEN[k][1], r); if (how === 'wit' && nw > 1) how = 'talk'; const tx = CLUES[c.id][k] || GEN[k][0], x = how === 'scene' ? { at: pl[ns++] } : how === 'wit' ? { by: wits[nw++].id } : {};
    return { k, how, ...x, t: tx.replace('{O}', N.O).replace('{E}', N.E).replace('{v}', VALS[k][cul.t[k]].c) };
  });
  cast.forEach((p, i) => { const row = Math.floor(i / 6) * 6; p.near = [i - 1, i + 1].filter(n => n >= row && n < row + 6).map((n, j) => { const q = cast[n]; return { id: q.id, k: q.lie ? q.lie.k : daily[(i + j) % daily.length] }; }); });
  const free = rest.filter(p => !wits.slice(0, nw).includes(p));
  if (c.theories) {
    const m = free.filter(p => !p.f), extra = shuffle(c.theories.any, r), roles = [['desk', m[0]], ['look', m[1]], ['rumor', free.find(p => p !== m[0] && p !== m[1])]];
    m[0].color = { n: '', c: 0xff8fb8 }; for (const [k, p] of roles) { p.role = k; p.bias = { say: say(c.theories[k].say, p), true: c.theories[k].true }; }
    for (const p of free.filter(p => p.role === 'plain').slice(0, extra.length)) { const b = extra.pop(); p.role = 'any'; p.bias = { say: say(b.say, p), true: b.true }; }
  } else for (const p of cast) if (BIAS[p.id]) p.bias = BIAS[p.id];
  const biased = cast.filter(p => p.bias), plain = shuffle(cast.filter(p => p.role === 'plain'), r);
  for (const p of cast) p.suspect = pickOne(biased.filter(q => q !== p), r).id;
  const tw = TWISTS[c.id], V = plain[0], secret = c.secret ? { keep: 1, personal: 1, ...c.secret } : { bait: tw.bait, ...pickOne(tw.list, r) };
  if (tw) { const t = s => say(s, cul).replaceAll('{V}', V.name).replace(/<([^\/>]*)\/([^>]*)>/g, (_, m, f) => V.f ? f : m); secret.own = secret.own.map(t); for (const k of ['win', 'lose', 'moral']) if (secret[k]) secret[k] = t(secret[k]); if (secret.gray) secret.gray = Object.fromEntries(Object.entries(secret.gray).map(([k, o]) => [k, { ...o, x: t(o.x) }])); }
  const brief = MODE_SAY[mode].replace('{w}', N.w || '').replace('{x}', lastHeard ? lastHeard.name : '');
  return { c, mode, brief, cast, attrs, daily, culprit: cul.id, friend: secret.other ? plain[1].id : cul.id, secret, clues };
}
