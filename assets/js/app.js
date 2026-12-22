(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const targetSelector = group.dataset.filterGroup;
    const buttons = group.querySelectorAll("[data-filter]");
    const items = document.querySelectorAll(targetSelector);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.filter;
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        items.forEach((item) => {
          const cats = (item.dataset.category || "").split(",").map((s) => s.trim());
          item.hidden = value !== "all" && !cats.includes(value);
        });
      });
    });
  });

  const dialog = document.querySelector("#detailModal");
  if (dialog) {
    const titleEl = dialog.querySelector("#modalTitle");
    const metaEl = dialog.querySelector("#modalMeta");
    const bodyEl = dialog.querySelector("#modalBody");
    const closeBtn = dialog.querySelector("#closeModal");

    document.querySelectorAll("[data-detail-title]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        titleEl.textContent = trigger.dataset.detailTitle || "";
        metaEl.textContent = trigger.dataset.detailMeta || "";
        bodyEl.textContent = trigger.dataset.detailBody || "";
        dialog.showModal();
      });
    });
    closeBtn?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  document.querySelectorAll(".consult-form").forEach((form) => {
    const status = form.querySelector(".form-status");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const phone = (data.phone || "").replace(/\s+/g, "");
      if (!data.fullname?.trim() || !/^0\d{8,10}$/.test(phone)) {
        status.style.color = "#b42318";
        status.textContent = "Vui lòng nhập họ tên và số điện thoại hợp lệ (bắt đầu bằng 0).";
        return;
      }
      const saved = JSON.parse(localStorage.getItem("snetestate_leads") || "[]");
      saved.push({ ...data, phone, createdAt: new Date().toISOString() });
      localStorage.setItem("snetestate_leads", JSON.stringify(saved));
      status.style.color = "#067647";
      status.textContent = `Đã ghi nhận yêu cầu tư vấn cho ${data.fullname}. Chuyên viên SnetEstate sẽ liên hệ sớm.`;
      form.reset();
    });
  });
})();