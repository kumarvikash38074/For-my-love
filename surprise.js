const unlockTimestamp = Date.parse("2026-05-04T17:00:00.000Z");

const slides = Array.from(document.querySelectorAll(".slide"));
const sliderWindow = document.querySelector(".slider-window");
const sliderTrack = document.getElementById("sliderTrack");
const gift = document.getElementById("gift");
const lockScreen = document.getElementById("lockScreen");
const unlockStatus = document.getElementById("unlockStatus");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const pageDots = document.getElementById("pageDots");

const countdownUnits = {
  days: document.getElementById("daysUnit"),
  hours: document.getElementById("hoursUnit"),
  minutes: document.getElementById("minutesUnit"),
  seconds: document.getElementById("secondsUnit"),
};

const countdownValues = {
  days: document.getElementById("daysValue"),
  hours: document.getElementById("hoursValue"),
  minutes: document.getElementById("minutesValue"),
  seconds: document.getElementById("secondsValue"),
};

const countryNodes = {
  cambodiaTime: document.getElementById("cambodiaTime"),
  cambodiaDate: document.getElementById("cambodiaDate"),
  indiaTime: document.getElementById("indiaTime"),
  indiaDate: document.getElementById("indiaDate"),
  cambodiaClock: document.getElementById("cambodiaClock"),
  indiaClock: document.getElementById("indiaClock"),
};

const timeFormatters = {
  cambodiaTime: new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Phnom_Penh",
  }),
  indiaTime: new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }),
  cambodiaDate: new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Phnom_Penh",
  }),
  indiaDate: new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }),
};

let activeSlideIndex = 0;
let touchStartX = 0;
let giftIsOpen = false;

function isCompactViewport() {
  return window.matchMedia("(max-width: 1080px), (max-height: 820px)").matches;
}

function syncSliderHeight() {
  if (!sliderWindow) {
    return;
  }

  if (!giftIsOpen || !isCompactViewport()) {
    sliderWindow.style.height = "";
    return;
  }

  const activeSlide = slides[activeSlideIndex];

  if (!activeSlide) {
    return;
  }

  const target = activeSlide.querySelector(".slide-card") ?? activeSlide;
  const targetHeight = Math.ceil(target.getBoundingClientRect().height);

  sliderWindow.style.height = `${targetHeight}px`;
}

function formatPageNumber(index) {
  return String(index + 1).padStart(2, "0");
}

function buildDots() {
  pageDots.innerHTML = "";

  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "page-dot";
    dot.setAttribute("aria-label", `Go to page ${index + 1}`);
    dot.style.setProperty("--orbit-angle", `${(360 / slides.length) * index}deg`);
    dot.addEventListener("click", () => setActiveSlide(index));
    pageDots.appendChild(dot);
  });
}

function updateControls() {
  prevButton.disabled = activeSlideIndex === 0;
  nextButton.classList.toggle("is-restart", activeSlideIndex === slides.length - 1);
  nextButton.setAttribute(
    "aria-label",
    activeSlideIndex === slides.length - 1 ? "Restart from the first page" : "Go to next page",
  );

  slides.forEach((slide, index) => {
    slide.classList.toggle("is-active", index === activeSlideIndex);
  });

  Array.from(pageDots.children).forEach((dot, index) => {
    dot.classList.toggle("is-active", index === activeSlideIndex);
  });
}

function resetSlideScrollPosition() {
  slides.forEach((slide) => {
    slide.scrollTop = 0;
    slide.scrollLeft = 0;

    const card = slide.querySelector(".slide-card");

    if (card) {
      card.scrollTop = 0;
      card.scrollLeft = 0;
    }
  });

  sliderWindow.scrollTop = 0;
  sliderWindow.scrollLeft = 0;

  if (giftIsOpen && isCompactViewport()) {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }
}

function setActiveSlide(index) {
  activeSlideIndex = Math.max(0, Math.min(index, slides.length - 1));
  sliderTrack.style.transform = `translate3d(-${activeSlideIndex * 100}%, 0, 0)`;
  updateControls();
  window.requestAnimationFrame(() => {
    resetSlideScrollPosition();
    syncSliderHeight();
  });
}

function goNext() {
  if (activeSlideIndex === slides.length - 1) {
    setActiveSlide(0);
    return;
  }

  setActiveSlide(activeSlideIndex + 1);
}

function goPrev() {
  setActiveSlide(activeSlideIndex - 1);
}

function updateCountryTimes(now) {
  const cambodiaTime = timeFormatters.cambodiaTime.format(now);
  const indiaTime = timeFormatters.indiaTime.format(now);
  const cambodiaDate = timeFormatters.cambodiaDate.format(now);
  const indiaDate = timeFormatters.indiaDate.format(now);

  countryNodes.cambodiaTime.textContent = cambodiaTime;
  countryNodes.indiaTime.textContent = indiaTime;
  countryNodes.cambodiaDate.textContent = cambodiaDate;
  countryNodes.indiaDate.textContent = indiaDate;
  countryNodes.cambodiaClock.textContent = cambodiaTime;
  countryNodes.indiaClock.textContent = indiaTime;
}

function triggerCountdownPulse(unit) {
  unit.classList.remove("is-changing");
  void unit.offsetWidth;
  unit.classList.add("is-changing");
}

function setCountdownValue(key, value) {
  const padded = String(value).padStart(2, "0");
  const node = countdownValues[key];

  if (node.textContent === padded) {
    return;
  }

  node.textContent = padded;
  triggerCountdownPulse(countdownUnits[key]);
}

function unlockGift() {
  if (giftIsOpen) {
    return;
  }

  giftIsOpen = true;
  unlockStatus.textContent = "It is finally midnight in Cambodia. Opening your birthday surprise.";

  gift.hidden = false;
  gift.setAttribute("aria-hidden", "false");
  gift.classList.add("is-visible");

  document.body.classList.remove("is-locked");
  document.body.classList.add("gift-open");

  setActiveSlide(0);

  window.requestAnimationFrame(() => {
    lockScreen.classList.add("is-fading");
  });

  window.setTimeout(() => {
    lockScreen.hidden = true;
    window.scrollTo(0, 0);
  }, 720);

  window.requestAnimationFrame(syncSliderHeight);
}

function updateCountdown(now) {
  const difference = Math.max(0, unlockTimestamp - now.getTime());

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);

  setCountdownValue("days", days);
  setCountdownValue("hours", hours);
  setCountdownValue("minutes", minutes);
  setCountdownValue("seconds", seconds);

  if (difference === 0) {
    unlockGift();
    return;
  }

  unlockStatus.textContent =
    days > 0
      ? "Your surprise is waiting for your birthday night to begin."
      : "Only a little longer now. Your midnight is almost here.";
}

function refreshTimeState() {
  const now = new Date();
  updateCountryTimes(now);
  updateCountdown(now);
}

function bindPageControls() {
  prevButton.addEventListener("click", goPrev);
  nextButton.addEventListener("click", goNext);

  document.addEventListener("keydown", (event) => {
    if (!giftIsOpen) {
      return;
    }

    if (event.key === "ArrowRight") {
      goNext();
    }

    if (event.key === "ArrowLeft") {
      goPrev();
    }
  });

  gift.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].screenX;
    },
    { passive: true },
  );

  gift.addEventListener(
    "touchend",
    (event) => {
      if (!giftIsOpen) {
        return;
      }

      const touchEndX = event.changedTouches[0].screenX;
      const delta = touchStartX - touchEndX;

      if (Math.abs(delta) < 40) {
        return;
      }

      if (delta > 0) {
        goNext();
      } else {
        goPrev();
      }
    },
    { passive: true },
  );

  window.addEventListener("resize", syncSliderHeight);

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(() => {
      window.requestAnimationFrame(syncSliderHeight);
    });

    slides.forEach((slide) => {
      const card = slide.querySelector(".slide-card");

      if (card) {
        resizeObserver.observe(card);
      }
    });
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      window.requestAnimationFrame(syncSliderHeight);
    });
  }
}

function initialize() {
  buildDots();
  setActiveSlide(0);
  bindPageControls();
  refreshTimeState();
  window.setInterval(refreshTimeState, 1000);
}

initialize();
