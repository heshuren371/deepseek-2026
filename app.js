(() => {
  "use strict";

  const data = window.DS2026_DATA;
  if (!data || !Array.isArray(data.tracks)) return;

  const refs = {
    trackApp: document.getElementById("trackApp"),
    tabs: document.getElementById("trackTabs"),
    trackType: document.getElementById("trackType"),
    trackName: document.getElementById("trackName"),
    trackBlurb: document.getElementById("trackBlurb"),
    pointDate: document.getElementById("pointDate"),
    pointModel: document.getElementById("pointModel"),
    pointValue: document.getElementById("pointValue"),
    pointDelta: document.getElementById("pointDelta"),
    chartWrap: document.getElementById("chartWrap"),
    timeRange: document.getElementById("timeRange"),
    rangeStart: document.getElementById("rangeStart"),
    rangeEnd: document.getElementById("rangeEnd"),
    trackNoteText: document.getElementById("trackNoteText"),
    playBtn: document.getElementById("playBtn"),
    playIcon: document.getElementById("playIcon"),
    playLabel: document.getElementById("playLabel"),
    readProgress: document.getElementById("readProgress"),
    navToggle: document.getElementById("navToggle"),
    mobileNav: document.getElementById("mobileNav"),
    copyLink: document.getElementById("copyLink"),
    copyFeedback: document.getElementById("copyFeedback")
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = {
    trackIndex: 0,
    pointIndex: 0,
    playing: false,
    playTimer: 0,
    tweenFrame: 0,
    displayedValue: 0,
    menuOpen: false
  };

  const fmt = (value) => value.toFixed(1);

  function humanDate(shortDate) {
    const [month, day] = shortDate.split(".").map(Number);
    return month + " 月 " + day + " 日";
  }

  function currentTrack() {
    return data.tracks[state.trackIndex];
  }

  function currentPoint() {
    return currentTrack().points[state.pointIndex];
  }

  function buildTabs() {
    refs.tabs.textContent = "";
    data.tracks.forEach((track, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "track-tab";
      button.dataset.track = track.id;
      button.style.setProperty("--tab-color", track.color);
      button.setAttribute("aria-pressed", String(index === state.trackIndex));

      const name = document.createElement("span");
      name.className = "tab-name";
      name.textContent = track.tab;

      const bench = document.createElement("span");
      bench.className = "tab-bench";
      bench.textContent = track.bench;

      button.append(name, bench);
      button.addEventListener("click", () => selectTrack(index));
      refs.tabs.append(button);
    });
  }

  function syncTabs() {
    [...refs.tabs.children].forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === state.trackIndex));
    });
  }

  function syncPlayButton() {
    refs.playBtn.setAttribute("aria-pressed", String(state.playing));
    refs.playBtn.setAttribute("aria-label", state.playing ? "暂停回放" : "回放这一年");
    refs.playLabel.textContent = state.playing ? "暂停回放" : "回放这一年";
    refs.playIcon.textContent = state.playing ? "Ⅱ" : "▶";
  }

  function stopPlayback() {
    state.playing = false;
    window.clearTimeout(state.playTimer);
    state.playTimer = 0;
    syncPlayButton();
  }

  function tweenNumber(from, to) {
    window.cancelAnimationFrame(state.tweenFrame);
    if (reducedMotion.matches || from === to) {
      state.displayedValue = to;
      refs.pointValue.textContent = fmt(to);
      return;
    }

    const duration = 360;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = from + (to - from) * eased;
      state.displayedValue = value;
      refs.pointValue.textContent = fmt(value);
      if (progress < 1) {
        state.tweenFrame = window.requestAnimationFrame(tick);
      } else {
        state.displayedValue = to;
        refs.pointValue.textContent = fmt(to);
      }
    };
    state.tweenFrame = window.requestAnimationFrame(tick);
  }

  function updatePoint(index, options = {}) {
    const animateNumber = options.animateNumber !== false;
    const track = currentTrack();
    const lastIndex = track.points.length - 1;
    state.pointIndex = Math.max(0, Math.min(lastIndex, index));
    const point = currentPoint();
    const base = track.points[0].value;

    refs.pointDate.textContent = point.date;
    refs.pointModel.textContent = point.model;

    const from = state.displayedValue;
    if (animateNumber) {
      tweenNumber(from, point.value);
    } else {
      window.cancelAnimationFrame(state.tweenFrame);
      state.tweenFrame = 0;
      state.displayedValue = point.value;
      refs.pointValue.textContent = fmt(point.value);
    }

    if (state.pointIndex === 0) {
      refs.pointDelta.textContent = "这一年的起点";
    } else {
      const difference = point.value - base;
      const sign = difference >= 0 ? "+" : "−";
      const ratio = point.value / base;
      refs.pointDelta.textContent =
        "较起点 " + sign + fmt(Math.abs(difference)) + " 分 · " + ratio.toFixed(1) + "×";
    }

    refs.timeRange.max = String(lastIndex);
    refs.timeRange.value = String(state.pointIndex);
    refs.timeRange.style.setProperty("--p", ((state.pointIndex / lastIndex) * 100).toFixed(1) + "%");
    refs.timeRange.setAttribute(
      "aria-valuetext",
      humanDate(point.date) + "，" + point.model + "，" + fmt(point.value) + " 分"
    );
    refs.rangeStart.textContent = track.points[0].date;
    refs.rangeEnd.textContent = track.points[lastIndex].date;

    renderChart();
  }

  function selectTrack(index) {
    if (index === state.trackIndex) return;
    stopPlayback();
    state.trackIndex = index;
    const track = currentTrack();
    const lastIndex = track.points.length - 1;
    refs.trackApp.style.setProperty("--track", track.color);

    refs.trackType.textContent = track.type;
    refs.trackName.textContent = track.bench;
    refs.trackBlurb.textContent = track.blurb;
    refs.trackNoteText.textContent = track.note;
    syncTabs();

    state.pointIndex = lastIndex;
    state.displayedValue = track.points[lastIndex].value;
    refs.pointValue.textContent = fmt(state.displayedValue);
    updatePoint(lastIndex, { animateNumber: false });

    if (!reducedMotion.matches && typeof refs.chartWrap.animate === "function") {
      refs.chartWrap.animate(
        [
          { opacity: 0.2, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: 280, easing: "ease-out" }
      );
    }
  }

  function chartGeometry() {
    const width = Math.max(300, Math.round(refs.chartWrap.getBoundingClientRect().width || 700));
    const compact = width < 520;
    return {
      width,
      height: compact ? 300 : 376,
      compact,
      left: compact ? 34 : 44,
      right: compact ? 20 : 27,
      top: compact ? 35 : 42,
      bottom: compact ? 39 : 44
    };
  }

  function renderChart() {
    const track = currentTrack();
    const points = track.points;
    const n = points.length;
    const active = state.pointIndex;
    const geo = chartGeometry();
    const innerWidth = geo.width - geo.left - geo.right;
    const innerHeight = geo.height - geo.top - geo.bottom;
    const xAt = (index) => geo.left + (n === 1 ? innerWidth / 2 : (innerWidth * index) / (n - 1));
    const yAt = (value) => geo.top + (1 - value / 100) * innerHeight;
    const one = (number) => number.toFixed(1);
    const gradientId = "chart-area-" + track.id;

    const X = points.map((_, index) => xAt(index));
    const Y = points.map((point) => yAt(point.value));

    let grid = "";
    [0, 25, 50, 75, 100].forEach((value) => {
      const y = yAt(value);
      grid += '<line class="chart-grid" x1="' + geo.left + '" y1="' + one(y) + '" x2="' +
        (geo.width - geo.right) + '" y2="' + one(y) + '"></line>';
      grid += '<text class="chart-axis" x="' + (geo.left - 8) + '" y="' + one(y + 3.4) +
        '" text-anchor="end">' + value + "</text>";
    });

    const allPath = X.map((x, index) =>
      (index === 0 ? "M" : "L") + one(x) + " " + one(Y[index])
    ).join(" ");
    const activePath = X.slice(0, active + 1).map((x, index) =>
      (index === 0 ? "M" : "L") + one(x) + " " + one(Y[index])
    ).join(" ");
    const areaPath = activePath + " L" + one(X[active]) + " " + one(yAt(0)) +
      " L" + one(X[0]) + " " + one(yAt(0)) + " Z";

    let dots = "";
    points.forEach((point, index) => {
      const isFuture = index > active;
      const isActive = index === active;
      const classes = "chart-dot" + (isFuture ? " is-future" : "") + (isActive ? " is-active" : "");
      const valueClasses = "chart-value" + (isFuture ? " is-future" : "") + (isActive ? " is-active" : "");
      const dateClasses = "chart-date" + (isFuture ? " is-future" : "") + (isActive ? " is-active" : "");

      dots += '<circle class="' + classes + '" cx="' + one(X[index]) + '" cy="' + one(Y[index]) +
        '" r="' + (isActive ? (geo.compact ? 5.6 : 6.2) : 4.5) + '"></circle>';
      dots += '<text class="' + valueClasses + '" x="' + one(X[index]) + '" y="' + one(Y[index] - (geo.compact ? 12 : 13)) +
        '" text-anchor="middle" style="font-size:' + (geo.compact ? 12.5 : 15) + 'px">' + fmt(point.value) + "</text>";
      dots += '<text class="' + dateClasses + '" x="' + one(X[index]) + '" y="' + one(geo.height - geo.bottom + 19) +
        '" text-anchor="middle" style="font-size:' + (geo.compact ? 9 : 10) + 'px">' + point.date + "</text>";
      dots += '<circle class="chart-point-hit" data-point="' + index + '" cx="' + one(X[index]) + '" cy="' + one(Y[index]) +
        '" r="' + (geo.compact ? 22 : 29) + '"><title>' + point.date + " · " + point.model + " · " + fmt(point.value) + "%</title></circle>";
    });

    const cursorX = one(X[active]);
    const svg = [
      '<svg viewBox="0 0 ' + geo.width + " " + geo.height + '" role="presentation" aria-hidden="true">',
      '<defs><linearGradient id="' + gradientId + '" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset="0%" stop-color="' + track.color + '" stop-opacity=".25"></stop>',
      '<stop offset="100%" stop-color="' + track.color + '" stop-opacity=".015"></stop>',
      "</linearGradient></defs>",
      grid,
      '<path class="chart-ghost" d="' + allPath + '"></path>',
      '<path class="chart-area" d="' + areaPath + '" style="fill:url(#' + gradientId + ')"></path>',
      '<path class="chart-line" d="' + activePath + '"></path>',
      '<line class="chart-cursor" x1="' + cursorX + '" y1="' + geo.top + '" x2="' + cursorX + '" y2="' +
        (geo.height - geo.bottom) + '"></line>',
      dots,
      "</svg>"
    ].join("");

    refs.chartWrap.innerHTML = svg;
    refs.chartWrap.setAttribute(
      "aria-label",
      track.bench + "：" + points.map((point) => point.date + " " + point.model + " " + fmt(point.value) + " 分").join("；") +
        "。当前选中 " + currentPoint().date + "，" + fmt(currentPoint().value) + " 分。"
    );
  }

  function startPlayback() {
    stopPlayback();
    const lastIndex = currentTrack().points.length - 1;
    updatePoint(0, { animateNumber: false });
    state.playing = true;
    syncPlayButton();

    const advance = () => {
      if (!state.playing) return;
      if (state.pointIndex >= lastIndex) {
        stopPlayback();
        return;
      }
      updatePoint(state.pointIndex + 1, { animateNumber: true });
      if (state.pointIndex >= lastIndex) {
        state.playTimer = window.setTimeout(stopPlayback, 520);
      } else {
        state.playTimer = window.setTimeout(advance, 880);
      }
    };

    state.playTimer = window.setTimeout(advance, 560);
  }

  refs.timeRange.addEventListener("input", (event) => {
    stopPlayback();
    updatePoint(Number(event.target.value), { animateNumber: true });
  });

  refs.chartWrap.addEventListener("click", (event) => {
    const target = event.target.closest ? event.target.closest("[data-point]") : null;
    if (!target) return;
    stopPlayback();
    updatePoint(Number(target.dataset.point), { animateNumber: true });
  });

  refs.playBtn.addEventListener("click", () => {
    if (state.playing) stopPlayback();
    else startPlayback();
  });

  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(renderChart);
  });

  function setupLatestView() {
    const tabs = [...document.querySelectorAll(".latest-tab")];
    if (!tabs.length) return;
    const panels = new Map(
      tabs.map((tab) => [tab, document.getElementById(tab.getAttribute("aria-controls"))])
    );

    function activate(tab) {
      tabs.forEach((candidate) => {
        const selected = candidate === tab;
        candidate.setAttribute("aria-selected", String(selected));
        candidate.tabIndex = selected ? 0 : -1;
        const panel = panels.get(candidate);
        if (!panel) return;
        panel.hidden = !selected;
        if (selected) panel.classList.add("inview");
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        tabs[nextIndex].focus();
        activate(tabs[nextIndex]);
      });
    });
  }

  function setupMobileNav() {
    const toggle = refs.navToggle;
    const nav = refs.mobileNav;
    if (!toggle || !nav) return;

    function setOpen(open) {
      state.menuOpen = open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭目录" : "打开目录");
      nav.hidden = !open;
    }

    toggle.addEventListener("click", () => setOpen(!state.menuOpen));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.menuOpen) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (state.menuOpen && !event.target.closest(".masthead")) setOpen(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && state.menuOpen) setOpen(false);
    });
  }

  function setupScrollProgress() {
    if (!refs.readProgress) return;
    let frame = 0;
    const update = () => {
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = documentHeight > 0
        ? Math.min(1, Math.max(0, window.scrollY / documentHeight))
        : 0;
      refs.readProgress.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    };
    window.addEventListener("scroll", () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function setupCopyLink() {
    if (!refs.copyLink) return;
    const feedback = refs.copyFeedback;
    let resetTimer = 0;

    refs.copyLink.addEventListener("click", async () => {
      const shareLink = document.querySelector(".share-url");
      const copyValue = shareLink ? shareLink.href : window.location.href;
      let copied = false;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(copyValue);
          copied = true;
        } catch (error) {
          copied = false;
        }
      }

      if (!copied) {
        const textArea = document.createElement("textarea");
        textArea.value = copyValue;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.top = "-1000px";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          copied = document.execCommand("copy");
        } catch (error) {
          copied = false;
        }
        textArea.remove();
      }

      window.clearTimeout(resetTimer);
      if (copied) {
        refs.copyLink.textContent = "已复制链接";
        refs.copyLink.classList.add("is-copied");
        feedback.textContent = "去微信粘贴给朋友吧。";
        resetTimer = window.setTimeout(() => {
          refs.copyLink.textContent = "复制链接";
          refs.copyLink.classList.remove("is-copied");
          feedback.textContent = "";
        }, 2600);
      } else {
        feedback.textContent = "没能自动复制，请长按上面的网址手动复制。";
      }
    });
  }

  function setupReveal() {
    const elements = [...document.querySelectorAll(".reveal")];
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("inview"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("inview");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    elements.forEach((element) => observer.observe(element));
  }

  function init() {
    buildTabs();
    const track = currentTrack();
    refs.trackApp.style.setProperty("--track", track.color);
    refs.trackType.textContent = track.type;
    refs.trackName.textContent = track.bench;
    refs.trackBlurb.textContent = track.blurb;
    refs.trackNoteText.textContent = track.note;
    syncTabs();

    state.pointIndex = track.points.length - 1;
    state.displayedValue = currentPoint().value;
    refs.pointValue.textContent = fmt(state.displayedValue);
    updatePoint(state.pointIndex, { animateNumber: false });
    syncPlayButton();
    setupReveal();
    setupLatestView();
    setupMobileNav();
    setupScrollProgress();
    setupCopyLink();
  }

  init();
})();
