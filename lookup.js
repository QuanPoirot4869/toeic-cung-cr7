const senses = {
  "at regular intervals": {
    at: "cứ mỗi · giới từ chỉ sự lặp lại theo thời gian",
    regular: "đều đặn, cách đều nhau/evenly spaced,periodic",
    intervals:
      "các khoảng thời gian giữa hai lần xảy ra/time gaps,periods of time",
  },
  "fresh produce": { produce: "nông sản, rau quả/fruit and vegetables" },
  "produce goods": { produce: "sản xuất/manufacture,make" },
  "meeting minutes": { minutes: "biên bản cuộc họp/meeting record" },
  "plant nursery": { plant: "cây trồng/seedling" },
  "book in advance": {
    advance: "trước · đi với in trong cụm này",
    book: "đặt chỗ/reserve",
  },
  "in advance": { advance: "trước · đi với in trong cụm này" },
  "deliver an address": {
    address: "bài phát biểu/speech,talk",
    deliver: "trình bày/give",
  },
  "address concerns": { address: "xử lý, giải quyết/handle,deal with" },
  "address a problem": { address: "giải quyết/tackle,resolve" },
  "apply to new clients": { apply: "áp dụng, có hiệu lực/pertain" },
  "travel restrictions": { travel: "việc đi lại/travel activities" },
  "seating capacity": { capacity: "sức chứa/maximum occupancy" },
  "training capacity": { capacity: "khả năng/ability" },
  "get a promotion": { promotion: "sự thăng chức/advancement" },
  "sales promotion": { promotion: "khuyến mãi/special offer" },
  "express mail": { express: "tốc hành/rapid,fast" },
  "computer monitor": { monitor: "màn hình/display,screen" },
  "monitor progress": { monitor: "theo dõi/track,observe" },
  "bargain over prices": { bargain: "mặc cả/negotiate,haggle" },
  "a real bargain": { bargain: "món hời/great deal" },
  "trade fair": { fair: "hội chợ/exhibition,expo" },
  "computer animation": { animation: "hoạt hình/animated graphics" },
  "run a business": { run: "điều hành/manage,operate" },
  "run a company": { run: "điều hành/manage,operate" },
  "pay a fine": { fine: "tiền phạt/penalty" },
  "be in charge of": { charge: "trách nhiệm/responsibility" },
  "in force": { force: "hiệu lực · in force nghĩa là đang có hiệu lực" },
  "take effect": {
    effect: "hiệu lực · take effect nghĩa là bắt đầu có hiệu lực",
  },
  "on foot": { foot: "bàn chân · on foot nghĩa là đi bộ" },
  "go with blue": { go: "chọn · dùng với with/choose,select" },
  "stand out": { stand: "stand out nghĩa là nổi bật/be noticeable" },
  "take place in May": {
    take: "take place nghĩa là diễn ra/happen,occur",
    place: "đi cùng take để diễn đạt việc diễn ra",
    may: "tháng Năm",
  },
  "take place in June": {
    take: "take place nghĩa là diễn ra/happen,occur",
    place: "đi cùng take để diễn đạt việc diễn ra",
  },
  "comfort a passenger": { comfort: "an ủi/reassure,console" },
  "a sweet treat": { treat: "món ngon đặc biệt/delicacy" },
  "bean sprouts": { sprouts: "mầm non/shoots" },
  "crates of Brussels sprouts": {
    sprouts: "Brussels sprouts nghĩa là cải tí hon",
  },
  "attend to a matter": {
    attend: "đi cùng to để chỉ việc xử lý/handle,deal with",
  },
  "free trial": { trial: "lần hoặc giai đoạn dùng thử/test" },
  "live band": { live: "biểu diễn trực tiếp/in person" },
  "leave keys at reception": { leave: "để lại/drop off" },
  "present at work": { present: "có mặt/in attendance" },
  "present findings": { present: "trình bày/report,show" },
  "subject to change": {
    subject: "chịu sự chi phối · subject to change nghĩa là có thể thay đổi",
  },
  "real estate": {
    real: "thuộc bất động sản",
    estate: "tài sản, bất động sản/property",
  },
  "check inventory": { inventory: "hàng tồn kho/stock" },
  "take inventory": { inventory: "việc kiểm kê/stocktaking" },
  "by the time we meet": { by: "chậm nhất vào lúc/no later than" },
  "keep shutting off": { keep: "liên tục, tiếp tục/continue" },
  "primary contact": { contact: "người liên hệ/contact person" },
  "just released": { just: "vừa mới/recently" },
  "parking authority": { authority: "cơ quan quản lý/agency" },
  "local authority": { authority: "cơ quan chính quyền/government body" },
  "service charge": { charge: "khoản phí/fee" },
  "charge a card": { charge: "tính tiền vào thẻ/bill" },
  right: {},
};
function lookup(btn) {
  const box = el("lookup"),
    was = btn.getAttribute("aria-expanded") === "true";
  document
    .querySelectorAll("h2 button")
    .forEach((b) => b.setAttribute("aria-expanded", "false"));
  if (was) {
    box.hidden = true;
    return;
  }
  const term = btn.textContent,
    k = term.toLowerCase(),
    phrase = data[deck[pos]][1];
  let info = senses[phrase]?.[k] || lexicon[k];
  const wordCard = data[deck[pos]][5];
  if (wordCard) info = lexicon[k] || info;
  if (term === "A" || term === "B")
    info = "Ký hiệu cho một đối tượng trong mẫu câu";
  if (term === "May") info = "tháng Năm";
  if (k === "regular" && phrase !== "at regular intervals")
    info = "thường xuyên/frequent,habitual";
  if (k === "address" && phrase.startsWith("address"))
    info = "giải quyết/handle,tackle";
  if (k === "credit" && phrase.includes("card")) info = "tín dụng";
  if (k === "pick" && phrase.startsWith("pick up"))
    info = phrase.includes("guests")
      ? "đón khách · dùng với up/collect"
      : "nhận, lấy · dùng với up/collect";
  if (k === "office" && phrase === "post office")
    info = "cơ sở, văn phòng · post office nghĩa là bưu điện";
  const [vi, near] = info.split("/");
  btn.setAttribute("aria-expanded", "true");
  box.hidden = false;
  box.innerHTML =
    '<div class="row spread"><strong lang="en">' +
    term +
    (wordCard ? ' <span class="quiet">· ' + wordCard + "</span>" : "") +
    (k === "intervals"
      ? ' <span class="quiet">· số nhiều của interval</span>'
      : "") +
    '</strong><button class="closeDef" aria-label="Đóng nghĩa từ" onclick="closeLookup()">×</button></div><div class="vi">' +
    vi +
    "</div>" +
    (near
      ? '<small>Đồng nghĩa / gần nghĩa</small><div class="row">' +
        near
          .split(",")
          .map(
            (t) =>
              '<button class="compact" lang="en" onclick="speak(this.dataset.text)" data-text="' +
              t +
              '">▷ ' +
              t +
              "</button>",
          )
          .join("") +
        "</div>"
      : '<div class="quiet">Không có từ thay thế trực tiếp phù hợp trong cụm này.</div>') +
    '<button class="compact repeat" onclick="speak(this.dataset.text)" data-text="' +
    term +
    '">▷ Nghe lại từ</button>';
  speak(term);
}
function closeLookup() {
  let b = document.querySelector("h2 [aria-expanded=true]");
  if (b) {
    b.setAttribute("aria-expanded", "false");
    el("lookup").hidden = true;
    b.focus({ preventScroll: true });
  }
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLookup();
});
