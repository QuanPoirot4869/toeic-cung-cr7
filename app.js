const el = (id) => document.getElementById(id),
  body = el("body"),
  ids = data.map((_, i) => i),
  key = "cr7-toeic-1";
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(key) || "{}");
} catch {}
let flags = saved.flags || {},
  pos = Number(saved.pos) || 0,
  mode = 0,
  deck = ids.slice(),
  reveal = false,
  choice = null,
  options = [],
  page = 0,
  score = 0,
  attempts = 0,
  type = 0;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ flags, pos: deck[pos] ?? 0 }));
  } catch {
    el("msg").textContent = "Trình duyệt không cho lưu tiến độ.";
  }
}
const norm = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d"),
  idx = data.map((d) => norm(d.slice(1).flat().join(" ")));
const source = (n) =>
  n === 25 || n === 26 ? n + "/" + (n + 28) : n >= 73 ? n + "/" + (n + 6) : n;
for (let n of new Set(data.map((d) => d[0])))
  el("src").add(new Option("Bài " + source(n), n));
function shuffle(a) {
  for (let i = a.length - 1; i > 0; --i) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function apply(mix = false) {
  const q = norm(el("q").value.trim()),
    src = el("src").value,
    f = el("filter").value;
  deck = ids.filter(
    (i) =>
      (!src || data[i][0] == src) &&
      idx[i].includes(q) &&
      (!f ||
        (f === "notes"
          ? data[i][3].length
          : f === "fresh"
            ? !flags[i]?.good
            : flags[i]?.[f])) &&
      (mode !== 1 || type !== 1 || data[i][3].length + data[i][4].length),
  );
  if (mix) shuffle(deck);
  page = 0;
  go(0);
}
function go(i) {
  pos = (i + deck.length) % deck.length || 0;
  choice = null;
  reveal = false;
  options = [];
  save();
  render();
}
function toggle(f) {
  let i = deck[pos],
    s = (flags[i] ??= {});
  s[f] = !s[f];
  if (f === "good" || f === "bad") s[f === "good" ? "bad" : "good"] = false;
  save();
  if (
    el("filter").value === f ||
    (el("filter").value === "fresh" && f === "good")
  ) {
    deck.splice(pos, 1);
    go(pos);
  } else render();
}
function mark(f) {
  let i = deck[pos],
    s = (flags[i] ??= {});
  s.good = f;
  s.bad = !f;
  let v = el("filter").value;
  if ((v === "fresh" && f) || (v === "good" && !f) || (v === "bad" && f))
    deck.splice(pos, 1);
  go(pos + (deck[pos] === i ? 1 : 0));
}
function tab(m) {
  let last = deck[pos];
  mode = m;
  apply();
  if (deck.includes(last)) go(deck.indexOf(last));
  page = Math.floor(pos / 40);
  render();
}
function openCard(i) {
  mode = 0;
  go(i);
  el("tabs").scrollIntoView();
}
function speak(t, rate = 0.93) {
  let msg = el("msg");
  msg.textContent = "";
  if (!window.speechSynthesis) {
    msg.textContent = "Trình duyệt chưa hỗ trợ đọc tiếng Anh.";
    return;
  }
  speechSynthesis.cancel();
  let a = new SpeechSynthesisUtterance(t);
  a.lang = el("lang").value;
  a.rate = rate;
  let voices = speechSynthesis.getVoices();
  a.voice =
    voices.find((v) => v.lang === a.lang && v.localService) ||
    voices.find((v) => v.lang === a.lang) ||
    null;
  a.onerror = (e) => {
    if (!["canceled", "interrupted"].includes(e.error))
      msg.textContent =
        "Chưa phát được âm thanh. Hãy kiểm tra giọng tiếng Anh của thiết bị.";
  };
  speechSynthesis.speak(a);
}
function syn(d) {
  return (
    "<div class=answer><div class=meaning>" +
    d[2] +
    "</div>" +
    [3, 4]
      .map((k) =>
        !d[k].length
          ? ""
          : "<div class=syn><small>" +
            (k === 3 ? "Ghi chú trong tài liệu" : "Ôn thêm") +
            "</small>" +
            d[k]
              .map(
                (t) =>
                  '<button onclick="speak(this.dataset.word)" data-word="' +
                  t +
                  '">▷ ' +
                  t +
                  "</button>",
              )
              .join("") +
            "</div>",
      )
      .join("") +
    "</div>"
  );
}
function answer(i) {
  if (choice !== null) return;
  choice = i;
  attempts++;
  let s = (flags[deck[pos]] ??= {});
  if (i === 0) {
    score++;
    if (el("filter").value !== "bad") s.bad = false;
  } else {
    s.bad = true;
    s.good = false;
  }
  save();
  render();
}
function question(d) {
  if (!options.length) {
    let right = type === 1 ? shuffle([...d[3], ...d[4]])[0] : d[2];
    let a = [right];
    for (let i of shuffle(ids.slice())) {
      let t = type === 1 ? data[i][1] : data[i][2];
      if (!a.includes(t) && !d.slice(1).flat().includes(t)) a.push(t);
      if (a.length === 4) break;
    }
    options = shuffle(a.map((t, i) => [t, i]));
  }
  return (
    "<div class=opts>" +
    options
      .map(
        ([t, i]) =>
          "<button " +
          (choice === null
            ? 'onclick="answer(' + i + ')"'
            : 'disabled class="' +
              (i === 0 ? "solid" : i === choice ? "wrong" : "") +
              '"') +
          ">" +
          t +
          "</button>",
      )
      .join("") +
    "</div>" +
    (choice === null
      ? ""
      : "<p><b>" +
        (choice === 0
          ? "Chính xác!"
          : "Chưa đúng. Đáp án là " +
            options.find((a) => a[1] === 0)[0] +
            ".") +
        "</b></p>" +
        syn(d))
  );
}
function render() {
  el("tabs").innerHTML = ["Thẻ học", "Trắc nghiệm", "Kho từ", "Phân biệt"]
    .map(
      (t, i) =>
        '<button class="' +
        (mode === i ? "active" : "") +
        '" onclick="tab(' +
        i +
        ')">' +
        t +
        "</button>",
    )
    .join("");
  let count = ids.filter((i) => flags[i]?.good).length;
  el("meter").innerHTML =
    count +
    " / " +
    ids.length +
    ' đã thuộc<div class=track><div style="width:' +
    (count / ids.length) * 100 +
    '%"></div></div>';
  el("tools").style.display = mode === 3 ? "none" : "flex";
  if (mode === 3) {
    body.innerHTML =
      "<div id=noteGrid>" +
      notes
        .map(([k, v]) => "<div class=paper><h3>" + k + "</h3>" + v + "</div>")
        .join("") +
      "</div>";
    return;
  }
  let quiz =
    mode === 1
      ? '<div class="row spread" style="margin-bottom:12px"><select class=compact aria-label="Dạng câu hỏi" onchange="type=+this.value;attempts=score=0;apply(true)"><option value=0>Chọn nghĩa tiếng Việt</option><option value=1 ' +
        (type ? "selected" : "") +
        ">Chọn cụm gần nghĩa</option></select><b>Đúng " +
        score +
        " / " +
        attempts +
        '</b><button class=compact onclick="score=attempts=0;apply(true)">Lượt mới</button></div>'
      : "";
  if (!deck.length) {
    body.innerHTML =
      quiz +
      "<div class=paper>Không còn mục phù hợp. <button onclick=\"el('q').value=el('src').value=el('filter').value='';apply()\">Xem tất cả</button></div>";
    return;
  }
  if (mode === 2) {
    let max = Math.ceil(deck.length / 40);
    body.innerHTML =
      '<div class=paper><div class="row spread"><b>' +
      deck.length +
      ' mục</b><button onclick="page--;render()" ' +
      (!page ? "disabled" : "") +
      ">Trước</button> Trang " +
      (page + 1) +
      " / " +
      max +
      '<button onclick="page++;render()" ' +
      (page >= max - 1 ? "disabled" : "") +
      ">Sau</button></div>" +
      deck
        .slice(40 * page, 40 * page + 40)
        .map(
          (i, j) =>
            '<button class=entry onclick="openCard(' +
            (40 * page + j) +
            ')"><span class=quiet>' +
            source(data[i][0]) +
            "</span>" +
            (data[i][5]
              ? "<b>" +
                data[i][1] +
                "</b><small class=pos>" +
                data[i][5] +
                "</small>"
              : data[i][1]) +
            "<span>" +
            data[i][2] +
            "</span>›</button>",
        )
        .join("") +
      "</div>";
    return;
  }
  let i = deck[pos],
    d = data[i],
    s = flags[i] || {},
    a = Math.max(0, Math.min(pos - 3, deck.length - 12));
  body.innerHTML =
    quiz +
    '<section><article><div class="row spread"><span class=tag>Bài ' +
    source(d[0]) +
    "</span><b class=quiet>" +
    (pos + 1) +
    " / " +
    deck.length +
    '</b><button aria-label="Lưu từ" class="star ' +
    (s.star ? "gold" : "") +
    '" onclick="toggle(\'star\')">' +
    (s.star ? "★" : "☆") +
    "</button></div><div class=face><small class=quiet>" +
    (mode === 1
      ? type
        ? "Chọn cụm gần nghĩa"
        : "Chọn nghĩa phù hợp"
      : s.good
        ? "Đã thuộc"
        : s.bad
          ? "Cần ôn lại"
          : "Đọc và nhớ nghĩa") +
    "</small><h2 lang=en>" +
    (d[5] ? "<span class=pos-card>" + d[5] + "</span> " : "") +
    d[1]
      .split(" ")
      .map(
        (t) =>
          '<button aria-expanded="false" aria-controls="lookup" onclick="lookup(this)">' +
          t +
          "</button>",
      )
      .join(" ") +
    '</h2><div id=lookup role=region aria-label="Tra từng từ" aria-live=polite hidden></div><button class=listen onclick="speak(data[deck[pos]][1])">▷ Nghe cả cụm</button> <button class=listen onclick="speak(data[deck[pos]][1],.63)">Nghe chậm</button></div>' +
    (mode === 1 ? question(d) : reveal ? syn(d) : "") +
    '<div class="row bottom"><button aria-label="Trước" onclick="go(pos-1)">Trước</button>' +
    (mode === 1
      ? '<button class="solid fill" onclick="go(pos+1)">' +
        (choice === null ? "Bỏ qua" : "Câu tiếp theo") +
        "</button>"
      : reveal
        ? '<button class="fill red" onclick="mark(false)">Cần ôn</button><button class="solid fill" onclick="mark(true)">✓ Đã thuộc</button>'
        : '<button class="solid fill" onclick="reveal=true;render()">Xem nghĩa và cách dùng</button>') +
    '<button aria-label="Sau" onclick="go(pos+1)">Sau</button></div></article><aside><div class="row spread"><h3>Danh sách học</h3><span class=quiet>' +
    deck.length +
    " mục</span></div><div class=queue>" +
    deck
      .slice(a, a + 12)
      .map(
        (k, j) =>
          '<button class="' +
          (k === i ? "here" : "") +
          '" onclick="go(' +
          (a + j) +
          ')"><span>' +
          (flags[k]?.good ? "✓ " : flags[k]?.star ? "★ " : "") +
          (a + j + 1) +
          "</span>" +
          data[k][1] +
          "</button>",
      )
      .join("") +
    "</div></aside></section>";
}
el("q").oninput = el("src").onchange = el("filter").onchange = () => apply();
el("mix").onclick = () => apply(true);
document.addEventListener("keydown", (e) => {
  if (mode > 1 || !deck.length || /INPUT|SELECT/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") go(pos + 1);
  if (e.key === "ArrowLeft") go(pos - 1);
  if (e.key === " " && mode === 0 && e.target === document.body) {
    e.preventDefault();
    reveal = !reveal;
    render();
  }
});

go(pos);
