(() => {
  "use strict";

  const STORAGE_KEY = "photoGallery.images.v1";
  const MAX_IMAGES = 200;
  const AUTO_DEMO_WHEN_EMPTY = true;
  const DEMO_COUNT = 10;
  const DEMO_CANVAS_SIZE = 520;
  const DEMO_JPEG_QUALITY = 0.78;

  const fileInput = document.getElementById("fileInput");
  const clearBtn = document.getElementById("clearBtn");
  const gallery = document.getElementById("gallery");
  const emptyState = document.getElementById("emptyState");

  const modal = document.getElementById("modal");
  const modalClose = document.getElementById("modalClose");
  const modalImg = document.getElementById("modalImg");
  const modalCaption = document.getElementById("modalCaption");

  let images = [];
  let currentIndex = -1;

  function uid() {
    return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "";
    const units = ["B", "KB", "MB", "GB"];
    let i = 0;
    let n = bytes;
    while (n >= 1024 && i < units.length - 1) {
      n /= 1024;
      i++;
    }
    return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  function safeParse(json) {
    try {
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function estimateBytesFromDataUrl(dataUrl) {
    if (typeof dataUrl !== "string") return 0;
    const comma = dataUrl.indexOf(",");
    if (comma < 0) return 0;
    const base64 = dataUrl.slice(comma + 1);
    return Math.floor((base64.length * 3) / 4);
  }

  function generateDemoDataUrl(index) {
    // Create a lightweight demo image so the UI can be previewed immediately.
    const size = DEMO_CANVAS_SIZE;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    const hue = (index * 42) % 360;
    const hue2 = (hue + 60) % 360;

    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, `hsl(${hue} 85% 55%)`);
    bg.addColorStop(1, `hsl(${hue2} 85% 55%)`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Add subtle pattern.
    for (let i = 0; i < 18; i++) {
      const x = (i * size) / 18;
      ctx.fillStyle = `rgba(255,255,255,${0.06 + (i % 3) * 0.02})`;
      ctx.beginPath();
      ctx.arc(x, size * (0.25 + ((i * 13) % 40) / 100), size * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dark overlay for text readability.
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 0, size, size);

    // Card frame.
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = Math.max(2, Math.floor(size * 0.008));
    const pad = Math.floor(size * 0.06);
    const r = Math.floor(size * 0.08);
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.arcTo(size - pad, pad, size - pad, size - pad, r);
    ctx.arcTo(size - pad, size - pad, pad, size - pad, r);
    ctx.arcTo(pad, size - pad, pad, pad, r);
    ctx.arcTo(pad, pad, size - pad, pad, r);
    ctx.closePath();
    ctx.stroke();

    // Label.
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    const fontSize = Math.floor(size * 0.08);
    ctx.font = `800 ${fontSize}px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`示例 ${index + 1}`, size / 2, size / 2);

    // Convert to JPEG to reduce localStorage footprint.
    try {
      return canvas.toDataURL("image/jpeg", DEMO_JPEG_QUALITY);
    } catch {
      return "";
    }
  }

  function generateDemoImages(count) {
    const now = Date.now();
    const list = [];
    for (let i = 0; i < count; i++) {
      const dataUrl = generateDemoDataUrl(i);
      if (!dataUrl) continue;
      list.push({
        id: uid(),
        name: `示例图片 ${i + 1}`,
        dataUrl,
        type: "image/jpeg",
        size: estimateBytesFromDataUrl(dataUrl),
        addedAt: now,
      });
    }
    return list;
  }

  function loadImages() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = safeParse(raw);
    if (!Array.isArray(parsed)) return [];
    // Basic shape validation to avoid runtime errors on corrupted storage.
    return parsed
      .filter((x) => x && typeof x === "object" && typeof x.dataUrl === "string")
      .map((x) => ({
        id: String(x.id ?? uid()),
        name: String(x.name ?? "image"),
        dataUrl: String(x.dataUrl),
        type: String(x.type ?? "image/*"),
        size: Number(x.size ?? 0),
        addedAt: Number(x.addedAt ?? Date.now()),
      }));
  }

  function persistImages() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
  }

  function setEmptyState() {
    emptyState.classList.toggle("show", images.length === 0);
  }

  function renderGallery() {
    gallery.innerHTML = "";
    setEmptyState();

    images.forEach((img, idx) => {
      const card = document.createElement("article");
      card.className = "card";
      card.dataset.index = String(idx);

      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "thumb";
      thumbBtn.setAttribute("aria-label", `预览：${img.name}`);

      const thumbImg = document.createElement("img");
      thumbImg.loading = "lazy";
      thumbImg.decoding = "async";
      thumbImg.src = img.dataUrl;
      thumbImg.alt = img.name;

      thumbBtn.appendChild(thumbImg);

      const meta = document.createElement("div");
      meta.className = "card-meta";

      const name = document.createElement("div");
      name.className = "card-name";
      name.title = img.name;
      name.textContent = img.name;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "deleteBtn";
      deleteBtn.textContent = "删除";
      deleteBtn.setAttribute("aria-label", `删除：${img.name}`);

      deleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeAtIndex(idx);
      });

      thumbBtn.addEventListener("click", () => openModal(idx));

      meta.appendChild(name);
      meta.appendChild(deleteBtn);

      card.appendChild(thumbBtn);
      card.appendChild(meta);

      gallery.appendChild(card);
    });
  }

  function openModal(index) {
    currentIndex = index;
    const item = images[index];
    if (!item) return;

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");

    modalImg.src = item.dataUrl;
    modalImg.alt = item.name;
    modalCaption.textContent = `${item.name}${item.size ? ` · ${formatBytes(item.size)}` : ""}`;

    // Move focus to close button for keyboard users.
    modalClose.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    currentIndex = -1;
    // Release memory pressure by clearing src.
    modalImg.src = "";
    modalCaption.textContent = "";
  }

  function navigateModal(delta) {
    if (images.length === 0 || currentIndex < 0) return;
    const next = (currentIndex + delta + images.length) % images.length;
    openModal(next);
  }

  function removeAtIndex(index) {
    const item = images[index];
    if (!item) return;
    const ok = window.confirm(`确认删除这张图片：${item.name}？`);
    if (!ok) return;

    images.splice(index, 1);
    try {
      persistImages();
    } catch (e) {
      // If quota is exceeded, the UI still reflects the removal.
      // We keep the error silent to not annoy.
    }
    renderGallery();

    if (currentIndex === index) closeModal();
    if (currentIndex > index) currentIndex--;
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error("读取失败"));
      reader.readAsDataURL(file);
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const remain = Math.max(0, MAX_IMAGES - images.length);
    if (remain === 0) {
      window.alert(`已达到最大图片数量限制（${MAX_IMAGES}）。请先删除一些图片再上传。`);
      return;
    }

    const selected = files.slice(0, remain);
    const skipped = files.length - selected.length;

    const next = [];
    for (const file of selected) {
      // Only handle image files; input accept="image/*" should already filter.
      if (!file.type || !file.type.startsWith("image/")) continue;
      const dataUrl = await readFileAsDataURL(file);
      next.push({
        id: uid(),
        name: file.name || "image",
        dataUrl,
        type: file.type,
        size: file.size || 0,
        addedAt: Date.now(),
      });
    }

    if (next.length === 0) return;

    images = images.concat(next);
    try {
      persistImages();
    } catch (e) {
      console.error(e);
      window.alert("写入 localStorage 失败：可能已超过容量上限。请上传更小的图片或减少数量。");
      // Keep UI consistent with storage failure by reloading from storage.
      images = loadImages();
    }

    renderGallery();
    if (skipped > 0) {
      // Soft notification: user selected more than allowed.
      window.alert(`已上传 ${next.length} 张图片。其余 ${skipped} 张因达到上限未处理。`);
    }
  }

  function clearAll() {
    const ok = window.confirm("确认清空所有已保存的图片（localStorage）？此操作不可撤销。");
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    images = [];
    closeModal();
    renderGallery();
  }

  function onKeyDown(e) {
    if (!modal.classList.contains("show")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      navigateModal(-1);
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      navigateModal(1);
      return;
    }
  }

  function init() {
    images = loadImages();

    if (images.length === 0 && AUTO_DEMO_WHEN_EMPTY) {
      const generated = generateDemoImages(DEMO_COUNT);
      if (generated.length > 0) {
        images = generated;
        try {
          persistImages();
        } catch (e) {
          // If quota is exceeded, fall back to empty state.
          images = [];
        }
      }
    }

    renderGallery();

    fileInput.addEventListener("change", async () => {
      if (!fileInput.files) return;
      await addFiles(fileInput.files);
      // Allow selecting the same file again.
      fileInput.value = "";
    });

    clearBtn.addEventListener("click", clearAll);
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", onKeyDown);

    // Optional: for screenshot/preview, allow opening the first image.
    const params = new URLSearchParams(window.location.search);
    const demoModal = params.get("demoModal");
    if (demoModal === "1" && images.length > 0) {
      // Defer to let layout complete.
      requestAnimationFrame(() => openModal(0));
    }
  }

  init();
})();

