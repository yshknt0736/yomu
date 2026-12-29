// 圏外でも開けるように、アプリの画面だけを端末に置く（本はここを通らない）。
// 手元の画面をすぐ出し、裏で新しい版を取っておく。画面から聞かれたら、取っておいた版の日時を返す（画面が自分より新しいと分かれば、切り替えるボタンを出す）。
// 同じ場所（github.io）にはダッシュボードもあるので、触るのは名前が yomu のものだけにする。
const CACHE = "yomu", FILES = ["./", "icon.png"];
const fresh = async file => {
  const res = await fetch(new Request(file, { cache: "no-cache" }));
  if (res.ok) await (await caches.open(CACHE)).put(file, res.clone());
  return res;
};
addEventListener("install", e => { skipWaiting(); e.waitUntil(Promise.all(FILES.map(async f => { if (!(await fresh(f)).ok) throw new Error(f); }))); });
addEventListener("activate", e => e.waitUntil(clients.claim()));
addEventListener("message", e => e.waitUntil(fresh("./").then(res => e.source.postMessage(res.headers.get("last-modified")), () => {}))); // 圏外なら黙っている
addEventListener("fetch", e => {
  const file = e.request.mode === "navigate" ? "./" : FILES.find(f => new URL(f, registration.scope).href === e.request.url);
  if (e.request.method !== "GET" || !file) return;
  const update = fresh(file);
  e.waitUntil(update.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(file)).then(hit => hit || update));
});
