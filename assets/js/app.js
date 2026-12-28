(() => {
  // 1. Menu mobile
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // 2. Bộ lọc danh mục (dự án / nội thất / tin tức)
  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const targetSelector = group.dataset.filterGroup;
    const buttons = group.querySelectorAll("[data-filter]");
    const items = Array.from(document.querySelectorAll(targetSelector));
    const parent = items[0]?.parentElement;

    let emptyMsg = null;
    if (parent) {
      emptyMsg = document.createElement("div");
      emptyMsg.className = "empty-filter";
      emptyMsg.textContent = "Không có mục phù hợp với danh mục đã chọn.";
      emptyMsg.style.display = "none";
      parent.appendChild(emptyMsg);
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.filter;
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));

        let visibleCount = 0;
        items.forEach((item) => {
          const cats = (item.dataset.category || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
          const match = value === "all" || cats.includes(value);
          item.hidden = !match;
          if (match) visibleCount++;
        });

        if (emptyMsg) {
          emptyMsg.style.display = visibleCount === 0 ? "" : "none";
        }
      });
    });
  });

  // 3. Modal xem chi tiết dự án / nội thất
  const dialog = document.querySelector("#detailModal");
  if (dialog) {
    const titleEl = dialog.querySelector("#modalTitle");
    const metaEl = dialog.querySelector("#modalMeta");
    const bodyEl = dialog.querySelector("#modalBody");
    const closeBtn = dialog.querySelector("#closeModal");

    document.querySelectorAll("[data-detail-title]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (titleEl) titleEl.textContent = trigger.dataset.detailTitle || "";
        if (metaEl) metaEl.textContent = trigger.dataset.detailMeta || "";
        if (bodyEl) bodyEl.textContent = trigger.dataset.detailBody || "";
        dialog.showModal();
      });
    });

    closeBtn?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // 4. Form tư vấn / đặt lịch (validate từng trường + lưu localStorage)
  const setStatus = (el, type, text) => {
    if (!el) return;
    el.className = `form-status show ${type}`;
    el.textContent = text;
  };

  const setFieldError = (input, msg) => {
    if (!input) return;
    const wrap =
      input.closest(".field, .form-group, .form-field, .input-group") ||
      (input.parentElement?.tagName === "LABEL" ? input.parentElement : null) ||
      input.parentElement;

    input.style.borderColor = msg ? "#dc2626" : "";
    input.style.background = msg ? "#fef2f2" : "";

    if (!wrap) return;
    let err = wrap.querySelector(".field-error");
    if (!err) {
      err = document.createElement("span");
      err.className = "field-error";
      err.style.display = "block";
      err.style.marginTop = "4px";
      wrap.appendChild(err);
    }
    wrap.classList.toggle("error", Boolean(msg));
    err.textContent = msg || "";
  };

  document.querySelectorAll(".consult-form").forEach((form) => {
    const status = form.querySelector(".form-status");
    const dateInput = form.querySelector('[name="date"]');
    if (dateInput) {
      dateInput.min = new Date().toISOString().split("T")[0];
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameEl = form.querySelector('[name="fullname"]');
      const phoneEl = form.querySelector('[name="phone"]');
      const targetEl = form.querySelector('[name="project"], [name="service"], [name="target"]');
      const timeEl = form.querySelector('[name="time"]');

      const fullname = (nameEl?.value || "").trim();
      const rawPhone = (phoneEl?.value || "").trim();
      const phone = rawPhone.replace(/[\s.-]/g, "");
      const target = (targetEl?.value || "").trim();
      const date = (dateInput?.value || "").trim();
      const time = (timeEl?.value || "").trim();

      let isValid = true;

      if (fullname.length < 2) {
        setFieldError(nameEl, "Vui lòng nhập họ và tên (tối thiểu 2 ký tự).");
        isValid = false;
      } else {
        setFieldError(nameEl, "");
      }

      const phoneRegex = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
      if (!phoneRegex.test(phone)) {
        setFieldError(phoneEl, "Số điện thoại không hợp lệ (ví dụ: 0383697284).");
        isValid = false;
      } else {
        setFieldError(phoneEl, "");
      }

      if (targetEl && !target) {
        setFieldError(targetEl, "Vui lòng chọn dự án hoặc dịch vụ.");
        isValid = false;
      } else if (targetEl) {
        setFieldError(targetEl, "");
      }

      const todayStr = new Date().toISOString().split("T")[0];
      if (dateInput) {
        if (!date) {
          setFieldError(dateInput, "Vui lòng chọn ngày hẹn.");
          isValid = false;
        } else if (date < todayStr) {
          setFieldError(dateInput, "Không thể chọn ngày trong quá khứ.");
          isValid = false;
        } else {
          setFieldError(dateInput, "");
        }
      }

      if (timeEl && !time) {
        setFieldError(timeEl, "Vui lòng chọn khung giờ.");
        isValid = false;
      } else if (timeEl) {
        setFieldError(timeEl, "");
      }

      if (!isValid) {
        setStatus(status, "error", "Vui lòng kiểm tra lại các trường thông tin màu đỏ.");
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      const saved = JSON.parse(localStorage.getItem("snetestate_leads") || "[]");
      saved.push({
        ...data,
        fullname,
        phone,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("snetestate_leads", JSON.stringify(saved));

      setStatus(
        status,
        "success",
        `Đã ghi nhận yêu cầu tư vấn cho ${fullname}. Chuyên viên SnetEstate sẽ liên hệ sớm.`
      );
      form.reset();
    });
  });
})();