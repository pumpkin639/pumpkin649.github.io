const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const branches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const hours = [
  { name: "子", label: "23-01", h: 0 },
  { name: "丑", label: "01-03", h: 2 },
  { name: "寅", label: "03-05", h: 4 },
  { name: "卯", label: "05-07", h: 6 },
  { name: "辰", label: "07-09", h: 8 },
  { name: "巳", label: "09-11", h: 10 },
  { name: "午", label: "11-13", h: 12 },
  { name: "未", label: "13-15", h: 14 },
  { name: "申", label: "15-17", h: 16 },
  { name: "酉", label: "17-19", h: 18 },
  { name: "戌", label: "19-21", h: 20 },
  { name: "亥", label: "21-23", h: 22 }
];
const elements = {
  木: {
    title: "青木逢风",
    text: "行动靠生长感驱动，适合把复杂事拆成长期结构。弱点是容易替未来焦虑，越需要结果时越要回到节律。",
    color: "#8ed081"
  },
  火: {
    title: "离火照夜",
    text: "感知力强，表达和判断都带速度。适合站到台前做选择，但要避免情绪过热时把临时火光当成终局。",
    color: "#ed7f91"
  },
  土: {
    title: "厚土藏金",
    text: "稳定、能扛事，擅长把散乱的人和资源重新归位。好运常来自耐心经营，不宜被短期比较牵走。",
    color: "#e7bf67"
  },
  金: {
    title: "白金定锋",
    text: "边界感与审美都强，适合做判断、筛选、定标准。遇事先辨轻重，少在不值得的局里消耗锋芒。",
    color: "#d7dce2"
  },
  水: {
    title: "玄水听潮",
    text: "直觉细密，能读到别人没说出的部分。适合研究、创作、策略型工作，切忌把沉默误认成停滞。",
    color: "#63d2c6"
  }
};
const branchElement = {
  寅: "木", 卯: "木",
  巳: "火", 午: "火",
  辰: "土", 戌: "土", 丑: "土", 未: "土",
  申: "金", 酉: "金",
  亥: "水", 子: "水"
};
const patterns = [
  ["开门见星", "今年适合主动开局，越是没人定义过的事，越能显出你的判断力。"],
  ["云中藏印", "贵人不一定高调出现，常藏在旧关系、旧作品、旧选择的回声里。"],
  ["逆水得珠", "阻力不是坏象，近期越绕的路越可能逼出真正有用的本事。"],
  ["金灯照壁", "适合清理边界，把拖延的承诺、暧昧的合作、模糊的钱账一次说清。"],
  ["木火通明", "灵感与执行同步上涨，但要把热情落到日程，否则容易亮一下就散。"],
  ["伏吟待雷", "表面慢，内里在蓄势。先稳住生活秩序，再等一个明确的信号出手。"]
];
const seasons = [
  ["入局", "新机会会先以小邀约、小变动出现，别急着扩大，先试水。"],
  ["修枝", "适合做取舍，少答应一点，反而让真正重要的事长得更快。"],
  ["照影", "关系议题会变清楚，真诚比技巧更有用。"],
  ["起势", "行动窗口打开，尤其适合发布、面试、谈条件、换节奏。"],
  ["归仓", "财务和资源需要归档，整理能直接带来安全感。"]
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const state = { mode: "exact" };

function hashText(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

function dayIndex(dateText) {
  const date = dateText ? new Date(`${dateText}T12:00:00`) : new Date();
  const base = new Date("1900-01-31T12:00:00");
  return Math.floor((date - base) / 86400000);
}

function getHourBranch(hour) {
  if (hour === 23) return 0;
  return Math.floor((hour + 1) / 2) % 12;
}

function pillar(index) {
  return `${stems[index % 10]}${branches[index % 12]}`;
}

function buildChart(data, hour) {
  const d = dayIndex(data.birthDate);
  const seed = hashText(`${data.name}|${data.place}|${data.gender}|${data.birthDate}|${hour}`);
  const year = Number((data.birthDate || "2000").slice(0, 4)) || 2000;
  const month = Number((data.birthDate || "2000-01").slice(5, 7)) || 1;
  const hourBranch = getHourBranch(hour);
  const yearPillar = pillar(year - 4);
  const monthPillar = pillar((year - 1900) * 12 + month + 14);
  const dayPillar = pillar(d + 40);
  const hourPillar = pillar((d % 10) * 12 + hourBranch);
  const allBranches = [yearPillar[1], monthPillar[1], dayPillar[1], hourPillar[1]];
  const score = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  allBranches.forEach((b, index) => {
    score[branchElement[b]] += index === 2 ? 3 : 2;
  });
  score[["木", "火", "土", "金", "水"][seed % 5]] += 1;
  const dominant = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
  const pattern = patterns[(seed + d + hourBranch) % patterns.length];
  const season = seasons[(seed + month + hourBranch) % seasons.length];
  const glyph = dayPillar[0];
  const polarity = stems.indexOf(glyph) % 2 === 0 ? "阳" : "阴";
  return { hour, hourBranch, pillars: [yearPillar, monthPillar, dayPillar, hourPillar], score, dominant, pattern, season, glyph, polarity, seed };
}

function candidateHours() {
  if (state.mode === "exact") {
    const value = $("#birthTime").value || "08:30";
    return [Number(value.slice(0, 2))];
  }
  if (state.mode === "range") {
    const selected = hours.find((item) => item.name === $("#timeRange").value) || hours[4];
    return [selected.h - 1 < 0 ? 23 : selected.h - 1, selected.h, selected.h + 1];
  }
  const checks = $$(".oracle-questions input:checked").map((node) => node.value);
  const preferred = new Set();
  if (checks.includes("early")) ["寅", "卯", "辰"].forEach((x) => preferred.add(x));
  if (checks.includes("public")) ["巳", "午", "未", "申"].forEach((x) => preferred.add(x));
  if (checks.includes("late")) ["戌", "亥", "子"].forEach((x) => preferred.add(x));
  const base = preferred.size ? hours.filter((item) => preferred.has(item.name)) : hours;
  return base.map((item) => item.h);
}

function summarize(charts) {
  const total = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  charts.forEach((chart) => {
    Object.keys(total).forEach((key) => {
      total[key] += chart.score[key];
    });
  });
  const dominant = Object.entries(total).sort((a, b) => b[1] - a[1])[0][0];
  const pattern = charts[Math.floor(charts.length / 2)].pattern;
  const season = charts[(charts[0].seed + charts.length) % charts.length].season;
  const branchesUsed = new Set(charts.map((chart) => chart.hourBranch));
  const confidence = Math.max(48, Math.round(100 - (branchesUsed.size - 1) * 6.8));
  const stableRate = Math.round((charts.filter((chart) => chart.dominant === dominant).length / charts.length) * 100);
  return { dominant, pattern, season, confidence: Math.min(confidence, stableRate), total };
}

function renderMatrix(charts) {
  const active = new Set(charts.map((chart) => branches[chart.hourBranch]));
  const dominantCounts = charts.reduce((acc, chart) => {
    acc[branches[chart.hourBranch]] = chart.dominant;
    return acc;
  }, {});
  $("#hourMatrix").innerHTML = hours.map((item) => {
    const level = active.has(item.name) ? (dominantCounts[item.name] ? "hot" : "mid") : "";
    return `<div class="hour-cell ${level}"><span>${item.name}</span></div>`;
  }).join("");
}

function renderAdvice(mode, confidence, dominant) {
  const advice = [];
  if (mode === "unknown") {
    advice.push("未知出生时间已用十二时辰并行推演：只输出跨时辰仍稳定的主题，把受时辰影响大的内容降权。");
    advice.push("若想继续缩小时辰，可回忆出生前后线索：天刚亮、午饭前后、傍晚、深夜；任意一个模糊锚点都能提升盘面精度。");
  } else if (mode === "range") {
    advice.push("大概时辰会同时计算前后邻近区间，结果以重叠部分为主，避免把边界误差当成定论。");
  } else {
    advice.push("当前按精确时间起盘，时柱权重完整计入，适合看行动节奏、表达方式和近期窗口。");
  }
  advice.push(`主气为${dominant}：近期最适合补足它的反面。太快则慢，太散则收，太硬则留一点余地。`);
  advice.push(confidence < 70 ? "盘面分歧偏高，重大决定只取方向感，不取绝对断语。" : "盘面稳定度较高，可以把建议落到具体日程和关系选择里。");
  $("#adviceList").innerHTML = advice.map((item) => `<li>${item}</li>`).join("");
}

function cast() {
  const data = {
    name: $("#name").value.trim() || "无名星客",
    place: $("#place").value.trim() || "未录入",
    gender: $("#gender").value,
    birthDate: $("#birthDate").value
  };
  const hoursToRead = candidateHours();
  const charts = hoursToRead.map((hour) => buildChart(data, (hour + 24) % 24));
  const summary = summarize(charts);
  const element = elements[summary.dominant];
  const first = charts[0];
  $("#result").classList.remove("hidden");
  $("#readingName").textContent = `${data.name} · ${data.place}`;
  $("#coreGlyph").textContent = first.glyph;
  $("#mainTitle").textContent = `${first.polarity}${summary.dominant}局`;
  $("#confidenceLabel").textContent = `置信度 ${summary.confidence}%`;
  $("#confidenceMeter").value = summary.confidence;
  $("#elementTitle").textContent = element.title;
  $("#elementText").textContent = element.text;
  $("#patternTitle").textContent = summary.pattern[0];
  $("#patternText").textContent = summary.pattern[1];
  $("#seasonTitle").textContent = summary.season[0];
  $("#seasonText").textContent = summary.season[1];
  $("#matrixHint").textContent = state.mode === "unknown" ? "未知时辰并盘" : state.mode === "range" ? "邻近时辰并盘" : first.pillars.join(" ");
  $("#unknownSolution").textContent = state.mode === "unknown" ? "未知时辰解法" : state.mode === "range" ? "模糊时辰解法" : "精确盘解法";
  document.documentElement.style.setProperty("--gold", element.color);
  renderMatrix(charts);
  renderAdvice(state.mode, summary.confidence, summary.dominant);
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
}

function setupTimeRanges() {
  $("#timeRange").innerHTML = hours.map((item) => `<option value="${item.name}">${item.name}时 · ${item.label}</option>`).join("");
  $("#timeRange").value = "辰";
}

function setMode(mode) {
  state.mode = mode;
  $$(".segmented button").forEach((button) => button.classList.toggle("active", button.dataset.mode === mode));
  $$(".time-mode").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === mode));
  const text = { exact: "精确到小时", range: "只记得大概", unknown: "完全不知道" };
  $("#timeModeText").textContent = text[mode];
}

function setupStars() {
  const canvas = $("#stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * ratio);
    canvas.height = Math.floor(innerHeight * ratio);
    canvas.style.width = `${innerWidth}px`;
    canvas.style.height = `${innerHeight}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(140, Math.floor(innerWidth * innerHeight / 5200)) }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: Math.random() * 1.8 + 0.4,
      s: Math.random() * 0.4 + 0.1
    }));
  }
  function draw(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    stars.forEach((star) => {
      const pulse = 0.35 + Math.sin(t * 0.001 * star.s + star.x) * 0.25;
      ctx.beginPath();
      ctx.fillStyle = `rgba(246, 240, 220, ${pulse})`;
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
      star.y += star.s * 0.08;
      if (star.y > innerHeight + 4) star.y = -4;
    });
    requestAnimationFrame(draw);
  }
  resize();
  addEventListener("resize", resize);
  requestAnimationFrame(draw);
}

setupTimeRanges();
setupStars();
$$(".segmented button").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
$("#castBtn").addEventListener("click", cast);
$("#birthDate").valueAsDate = new Date(1996, 7, 8);
