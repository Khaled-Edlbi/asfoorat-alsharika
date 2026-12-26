/* الثقة بين اللاعب وكل شخص على حدة. السمعة متوسط هذه الثقات، ولا تُخزن وحدها.
   لكل شخص: t الثقة، b عمق المعرفة المباشرة (يقاوم كلام الآخرين)، mem آخر موقف يتذكره، from من غيّر رأيه، ft مقدار التغيير، hs ما تأثر به اليوم */
const freshT = (v = 50) => Object.fromEntries(POOL.map(p => [p.id, { t: v, b: 0, hs: 0 }]));
const repOf = T => Math.round(Object.values(T).reduce((a, o) => a + o.t, 0) / POOL.length);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* تفاعل مباشر: كسب الثقة يصعب كلما ارتفعت، وخسارتها تبطؤ قرب القاع */
function direct(T, id, d, kind) {
  const o = T[id], was = o.t; o.t = clamp(o.t + (d > 0 && o.t > 55 ? d * (102 - o.t) / 47 : d < 0 && o.t < 30 ? d * (o.t + 6) / 36 : d), 0, 100); o.b = Math.min(8, o.b + (Math.abs(d) >= 4 ? 1.5 : .5));
  if (kind && (Math.abs(d) >= 4 || !o.mem)) { o.mem = { k: kind, g: d > 0 ? 1 : 0 }; delete o.from; } return o.t - was;
}
/* اجتماع في غيابك: كل واحد يميل نحو رأي الآخرين. الرأي القوي أعلى صوتًا، والسلبي أسرع قليلًا، ومن يعرفك جيدًا يقاوم */
function mixTalk(T, ids, topic, bond) {
  const S0 = ids.map(i => T[i].t), out = [];
  ids.forEach((id, i) => {
    const o = T[id]; let sum = 0, w = 0, top = null, tw = 0; ids.forEach((j, n) => { if (n === i) return; const k = 1 + Math.abs(S0[n] - 50) / 20 * (T[j].b > 0 ? 1 : .5) + (bond ? Math.max(-.6, bond(id, j) * .35) : 0); sum += S0[n] * k; w += k; if (k > tw) { tw = k; top = j; } });
    const diff = sum / w - S0[i], rate = topic ? .28 : .06, d0 = diff * rate * (diff < 0 ? 1.15 : 1) / (1 + o.b * .5), room = Math.max(0, 14 - Math.abs(o.hs)), d = clamp(d0, -Math.min(8, room), Math.min(8, room));
    o.t = clamp(o.t + d, 0, 100); o.hs += Math.abs(d); if (Math.abs(d) >= 1) { o.ft = (o.from === top ? o.ft || 0 : 0) + d; o.from = top; } out.push([id, d, top]);
  }); return out;
}
/* نهاية اليوم: أحاديث الطريق إلى البيت، ثم يخف أثر الانطباعات السطحية */
function night(T, r = Math.random) { const ids = POOL.map(p => p.id); for (let n = 0; n < 5; n++) { const s = ids.slice().sort(() => r() - .5).slice(0, 2 + Math.floor(r() * 3)); mixTalk(T, s, r() < .35); } for (const o of Object.values(T)) { o.hs = 0; o.t += (50 - o.t) * (o.b < 2 ? .04 : .02); } }
/* ما يقوله الناس عنك وأنت غائب */
const MEM = {
  sold: 'نقل خبرًا قيل له على انفراد', told: 'أفشى سرًا ائتُمن عليه', snoop: 'فتّش درجًا ليس له', lie: 'اخترع كلامًا ليرسل الناس إلى بعضهم', push: 'يسأل كأنه محقق', noise: 'يشعل الجدال ثم يجلس ويتفرج', accuse: 'اتهم شخصًا لا علاقة له بالموضوع', listen: 'يسمع النميمة ويطلب المزيد',
  keep: 'كتم سرًا حين كان الكلام أسهل', care: 'يتذكر ما نقوله ويسأل عنه', help: 'ساعد زميلًا ولم يخبر أحدًا بالسبب', refuse: 'رفض أن يبيع أخبار الناس', joke: 'يعرف كيف يضحك على نفسه', talk: 'كلامه محترم ويستمع جيدًا', share: 'يشارك ما عنده', sorry: 'أخطأ ثم اعتذر بصدق'
};
const mood = (t, f) => t >= 68 ? (f ? 'منفتحة معك' : 'منفتح معك') : t >= 45 ? (f ? 'عادية معك' : 'عادي معك') : t >= 28 ? (f ? 'متحفظة معك' : 'متحفظ معك') : (f ? 'لا تثق بك' : 'لا يثق بك');
