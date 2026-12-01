(() => {
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const skinSwitchBtn = document.getElementById("skin-switch");
  const heroPortrait = document.getElementById("hero-portrait");
  const starsBtn = document.getElementById("stars-btn");
  const modal = document.getElementById("gta-modal");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const toastEl = document.getElementById("gta-toast");
  const dispatchForm = document.getElementById("dispatch-form");
  const dispatchStatus = document.getElementById("dispatch-status");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  /* ---------------------------------------------------------
     THEME TOGGLE (DARK / LIGHT)
  --------------------------------------------------------- */
  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", resolved);
    if (themeLabel) {
      themeLabel.textContent = resolved === "dark" ? "NIGHT" : "DAY";
    }
    try {
      localStorage.setItem("qt-gta-theme", resolved);
    } catch {
      /* ignore storage restrictions */
    }
  }

  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("qt-gta-theme") || "dark";
  } catch {
    savedTheme = "dark";
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      showToast(next === "dark" ? "MODE: VICE NIGHT (DARK)" : "MODE: SUNSET DAY (LIGHT)");
    });
  }

  /* ---------------------------------------------------------
     MOBILE DRAWER
  --------------------------------------------------------- */
  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const willOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !willOpen;
      mobileMenuBtn.setAttribute("aria-expanded", String(willOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileDrawer);
    });
  }

  /* ---------------------------------------------------------
     ACTIVE HUD NAV ON SCROLL
  --------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".hud-nav__link"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.section === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  /* ---------------------------------------------------------
     CHARACTER PORTRAIT SWITCHER
  --------------------------------------------------------- */
  const portraits = [
    { src: "assets/portrait-night.jpg", label: "NIGHT EDITION" },
    { src: "assets/portrait-cafe.jpg", label: "DAYLIGHT EDITION" }
  ];
  let portraitIdx = 0;

  if (skinSwitchBtn && heroPortrait) {
    skinSwitchBtn.addEventListener("click", () => {
      portraitIdx = (portraitIdx + 1) % portraits.length;
      heroPortrait.src = portraits[portraitIdx].src;
      showToast(`CHARACTER PHOTO: ${portraits[portraitIdx].label}`);
    });
  }

  /* ---------------------------------------------------------
     SKILLS & PROJECTS FILTERS
  --------------------------------------------------------- */
  function setupFilter(buttonSelector, itemSelector, dataAttr, itemDataAttr) {
    const buttons = Array.from(document.querySelectorAll(buttonSelector));
    const items = Array.from(document.querySelectorAll(itemSelector));
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filterValue = btn.dataset[dataAttr];
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        items.forEach((item) => {
          const cat = item.dataset[itemDataAttr];
          item.hidden = filterValue !== "all" && cat !== filterValue;
        });
      });
    });
  }

  setupFilter("[data-skill-filter]", ".skill-card", "skillFilter", "skillCat");
  setupFilter("[data-project-filter]", ".project-card", "projectFilter", "projectCat");

  /* ---------------------------------------------------------
     MODAL / EVIDENCE INSPECTOR
  --------------------------------------------------------- */
  const DOSSIER_MODALS = {
    tutoring: {
      kicker: "MISSION 01 // PHƯƠNG PHÁP & MÔN NHẬN DẠY",
      title: "Chương trình Gia sư Cá nhân hóa (Lộ trình 5 bước)",
      render: () => `
        <div class="body-copy">
          <p><strong>Phạm vi giảng dạy (theo CV):</strong></p>
          <ul>
            <li><strong>Tiếng Anh:</strong> THCS &amp; THPT — ngữ pháp, từ vựng, củng cố nền tảng, luyện thi, IELTS nền tảng.</li>
            <li><strong>Toán &amp; các môn văn hóa:</strong> Trao đổi linh hoạt theo lớp và nhu cầu của học sinh.</li>
          </ul>
          <p><strong>Quy trình triển khai 5 bước:</strong></p>
          <p>Đánh giá trình độ → Xác định mục tiêu → Xây dựng lộ trình → Luyện tập theo dạng bài → Kiểm tra tiến độ và điều chỉnh. Ưu tiên hiểu bản chất, tránh học thuộc máy móc.</p>
          <p><strong>Giá trị chuyển giao sang Thực tập Marketing:</strong> Kỹ năng phân tích đối tượng mục tiêu, hệ thống hóa thông tin, trình bày mạch lạc và theo dõi hiệu quả theo lộ trình.</p>
        </div>
      `
    },
    standardized: {
      kicker: "MISSION 02 // CHỨNG CHỈ QUỐC TẾ",
      title: "Hồ sơ IELTS 7.5 & SAT 1550/1600",
      render: () => `
        <div class="body-copy">
          <ul>
            <li><strong>IELTS Academic (09/2024):</strong> Overall <strong>7.5</strong> — Listening 8.5 · Reading 8.5 · Writing 6.5 · Speaking 6.0.</li>
            <li><strong>SAT (03/2025):</strong> <strong>1550/1600</strong> — Reading &amp; Writing 760 · Math 790.</li>
            <li><strong>Ghi chú hồ sơ:</strong> Bản scan IELTS, SAT sẵn sàng đính kèm khi nhà tuyển dụng yêu cầu.</li>
          </ul>
        </div>
        <div class="modal-gallery">
          <figure class="modal-figure">
            <img src="assets/cert-hsg-11.jpg" alt="Giấy chứng nhận Giải Ba HSG Tiếng Anh Cụm THPT Gia Lâm Long Biên" />
            <figcaption>Giải Ba HSG môn Tiếng Anh — Cụm trường THPT Gia Lâm – Long Biên (2023–2024)</figcaption>
          </figure>
        </div>
      `
    },
    olympiad: {
      kicker: "MISSION 03 // BẢN SCAN CHỨNG NHẬN",
      title: "Thành tích Olympic & Học sinh giỏi Tiếng Anh (2017–2024)",
      render: () => buildGalleryHtml([
        { src: "assets/cert-ioe.jpg", caption: "Huy chương Đồng khối 9 cấp Quốc gia — Olympic Tiếng Anh trên Internet (IOE 2021–2022)" },
        { src: "assets/cert-hsg-11.jpg", caption: "Giải Ba HSG môn Tiếng Anh — Cụm THPT Gia Lâm – Long Biên (2023–2024)" },
        { src: "assets/cert-olympic-10.jpg", caption: "Giải Nhì môn Tiếng Anh — Olympic Cụm THPT Gia Lâm – Long Biên (2022–2023)" },
        { src: "assets/cert-hsg-9.jpg", caption: "Giải Nhì HSG Tiếng Anh lớp 9 cấp huyện Gia Lâm (2021–2022)" },
        { src: "assets/cert-hsg-8.jpg", caption: "Giải Nhì Olympic Tiếng Anh lớp 8 cấp huyện Gia Lâm (2020–2021)" },
        { src: "assets/cert-olympic-5.jpg", caption: "Giải Khuyến khích Olympic Tiếng Anh lớp 5 cấp huyện (2017–2018)" }
      ])
    },
    asmo: {
      kicker: "MISSION 04 // ASMO OLYMPIAD 2019",
      title: "ASMO Science (Gold Award) & ASMO English (Bronze Award)",
      render: () => buildGalleryHtml([
        { src: "assets/cert-asmo-science.jpg", caption: "Gold Award – State Level — ASMO Science Olympiad 2019" },
        { src: "assets/cert-asmo-english.jpg", caption: "Bronze Award – State Level — ASMO English Olympiad 2019" }
      ])
    },
    stars: {
      kicker: "5-STAR RATING // ĐIỂM NHẤN HỒ SƠ",
      title: "5 Cột mốc nổi bật của Đào Ngọc Quỳnh Trang",
      render: () => `
        <div class="body-copy">
          <ol>
            <li><strong>Đại học Ngoại Thương (FTU):</strong> Chuyên ngành Marketing số (K64) · GPA: Xuất sắc.</li>
            <li><strong>SAT 1550/1600 (03/2025):</strong> Reading &amp; Writing 760 · Math 790.</li>
            <li><strong>IELTS Academic 7.5 (09/2024):</strong> Listening 8.5 · Reading 8.5.</li>
            <li><strong>Huy chương Đồng cấp Quốc gia (2021–2022):</strong> Olympic Tiếng Anh trên Internet (IOE).</li>
            <li><strong>ASMO Gold Award (2019) &amp; chuỗi giải HSG/Olympic Tiếng Anh:</strong> Từ cấp huyện đến cụm THPT.</li>
          </ol>
        </div>
      `
    }
  };

  function buildGalleryHtml(items) {
    return `<div class="modal-gallery">${items
      .map(
        (item) => `
        <figure class="modal-figure">
          <img src="${item.src}" alt="${escapeHtml(item.caption)}" loading="lazy" />
          <figcaption>${escapeHtml(item.caption)}</figcaption>
        </figure>`
      )
      .join("")}</div>`;
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function openModal(kicker, title, htmlContent) {
    if (!modal || !modalBody || !modalTitle || !modalKicker) return;
    modalKicker.textContent = kicker;
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".inspect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const def = DOSSIER_MODALS[btn.dataset.modalId];
      if (def) openModal(def.kicker, def.title, def.render());
    });
  });

  document.querySelectorAll(".thumb-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.lightboxSrc;
      const caption = btn.dataset.lightboxTitle || "Chứng nhận thành tích";
      openModal(
        "CERTIFICATE SCAN // VERIFIED",
        caption,
        buildGalleryHtml([{ src, caption }])
      );
    });
  });

  if (starsBtn) {
    starsBtn.addEventListener("click", () => {
      const def = DOSSIER_MODALS.stars;
      openModal(def.kicker, def.title, def.render());
    });
  }

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  /* ---------------------------------------------------------
     OFFLINE DISPATCH FORM (COPY TO CLIPBOARD)
  --------------------------------------------------------- */
  if (dispatchForm) {
    dispatchForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(dispatchForm);
      const recruiter = String(formData.get("recruiter") || "").trim();
      const role = String(formData.get("role") || "").trim();
      const message = String(formData.get("message") || "").trim();

      const formatted = [
        `Gửi Đào Ngọc Quỳnh Trang (FTU Marketing số K64),`,
        `Đơn vị tuyển dụng: ${recruiter}`,
        `Vị trí trao đổi: ${role}`,
        `Nội dung: ${message}`
      ].join("\n");

      try {
        await navigator.clipboard.writeText(formatted);
        if (dispatchStatus) {
          dispatchStatus.textContent = "Đã sao chép lời nhắn vào clipboard.";
        }
        showToast("DISPATCH COPIED TO CLIPBOARD");
      } catch {
        if (dispatchStatus) {
          dispatchStatus.textContent = "Trình duyệt chặn clipboard; vui lòng sao chép thủ công nội dung đã nhập.";
        }
        showToast("CLIPBOARD UNAVAILABLE");
      }
    });
  }
})();
