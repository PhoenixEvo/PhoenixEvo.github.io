// Each exported strip contains aligned GT, clamped cubic and residual 3DGS panels.
// The maps come from the original figures, never from differences of compressed previews.
window.createCTViewer = function (language) {
  const vi = language === "vi";
  const samples = [
    { id: 2, z: 257, psnr: { cubic: 40.44, res: 40.38 } },
    { id: 16, z: 344, psnr: { cubic: 43.77, res: 43.26 } },
    { id: 0, z: 37, psnr: { cubic: 28.72, res: 28.72 } }
  ];
  const names = { gt: vi ? "Ảnh gốc" : "Ground Truth", cubic: "Cubic", res: "3DGS-RES" };
  const pairs = [
    ["gt", "res"],
    ["gt", "cubic"],
    ["cubic", "res"]
  ];
  const container = document.createElement("div");
  container.className = "ct-launch";
  container.innerHTML = `
    <button type="button" aria-haspopup="dialog">${vi ? "Xem 3DGS-RES" : "Explore 3DGS-RES"} · 3×</button>
    <dialog class="tool-dialog ct-tool" aria-labelledby="ct-title">
      <header>
        <h2 id="ct-title">3DGS-RES · 3×</h2>
        <button type="button" data-close autofocus>${vi ? "Đóng" : "Close"}</button>
      </header>
      <div class="ct-body">
        <div class="ct-controls">
          <label>${vi ? "Ca" : "Case"} <select data-case></select></label>
          <label>${vi ? "Mặt phẳng" : "Plane"}
            <select data-plane><option>Axial</option><option>Coronal</option><option>Sagittal</option></select>
          </label>
          <button type="button" data-full>${vi ? "Toàn màn hình" : "Full screen"}</button>
        </div>
        <div class="ct-controls">
          <button type="button" data-mode="split">${vi ? "So sánh" : "Compare"}</button>
          <button type="button" data-mode="gt">${vi ? "Ảnh gốc" : "Ground truth"}</button>
          <button type="button" data-mode="map"></button>
          <button type="button" data-zoom-ct aria-pressed="false">${vi ? "Phóng 2×" : "2× zoom"}</button>
        </div>
        <label class="ct-pair">
          ${vi ? "Cặp so sánh" : "Comparison pair"}
          <select data-pair></select>
        </label>
        <div class="ct-scroll">
          <div class="compare-stage ct-stage">
            <img alt="">
            <span class="compare-line"></span>
            <input type="range" value="50" aria-label="${vi ? "Kéo để so sánh" : "Drag to compare"}">
          </div>
        </div>
        <p role="status"></p>
        <details>
          <summary>${vi ? "Nguồn ảnh và phương pháp" : "Image source and methods"}</summary>
          <p>${vi ? "Chỉ hiển thị những lát cắt có đủ dữ liệu đối chiếu. Hình trích từ kết quả thực nghiệm, đã cắt và thu nhỏ để xem trên web. Bản đồ giữ nguyên thang màu của hình gốc." : "Only slices with matched reconstructions are shown. Experimental figures were cropped and resized for the web. Maps retain their original colour scales."}</p>
          Rister, B., Shivakumar, K., Nobashi, T., &amp; Rubin, D. L. (2019).
          CT-ORG: A Dataset of CT Volumes With Multiple Organ Segmentations (Version 1) [dataset].
          The Cancer Imaging Archive.
          <a href="https://doi.org/10.7937/tcia.2019.tt7f4v7o" target="_blank" rel="noopener">DOI 10.7937/tcia.2019.tt7f4v7o</a>
          · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>
        </details>
      </div>
    </dialog>`;
  const find = selector => container.querySelector(selector);
  const dialog = find("dialog");
  const stage = find(".ct-stage");
  const sample = find("[data-case]");
  const plane = find("[data-plane]");
  const pair = find("[data-pair]");
  const split = find(".ct-stage input");
  const status = find("[role=status]");
  const zoom = find("[data-zoom-ct]");
  const expand = find("[data-full]");
  let mode = "split";
  samples.forEach(({id}) => sample.add(new Option(id)));
  pairs.forEach(([left, right]) => {
    pair.add(new Option(names[left] + (vi ? " và " : " vs ") + names[right], left + "-" + right));
  });
  const updateSplit = () => {
    const [left, right] = pairs[pair.selectedIndex];
    stage.style.setProperty("--split", split.value + "%");
    split.setAttribute("aria-valuetext", names[left] + " " + split.value + "%, " + names[right] + " " + (100 - split.value) + "%");
  };
  const draw = () => {
    const item = samples[sample.selectedIndex];
    const axis = plane.value.toLowerCase();
    const axial = axis === "axial";
    const map = mode === "map";
    const path = "./assets/projects/ct/" + item.id + "-" + axis;
    const pos = axial ? "z = " + item.z : axis === "coronal" ? "y = 256" : "x = 256";
    const diff = axial ? (vi ? "Sai số" : "Errors") : (vi ? "Chênh lệch" : "Difference");
    find('button[data-mode="map"]').textContent = diff;
    container.querySelectorAll("button[data-mode]").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.mode === mode)));
    split.hidden = find(".compare-line").hidden = mode !== "split";
    pair.parentElement.hidden = mode !== "split";
    const [left, right] = pairs[pair.selectedIndex];
    stage.dataset.comparison = pair.value;
    updateSplit();
    const image = find("img");
    const source = path + (map ? "-map" : "") + ".webp";
    stage.dataset.mode = mode;
    stage.style.aspectRatio = map ? (axial ? "2920 / 1373" : "1440 / 1330") : (axial ? "1" : "640 / 620");
    image.onerror = () => { status.textContent = vi ? "Không tải được hình." : "Image unavailable."; };
    if (image.getAttribute("src") !== source) image.src = source;
    stage.style.setProperty("--image", map ? "none" : 'url("' + path + '.webp")');
    const caption = mode === "gt" ? names.gt :
      map ? (axial ? "10× |Cubic − GT|   /   10× |3DGS-RES − GT|" : "10× |3DGS-RES − Cubic|") :
      (vi ? "Trái: " : "Left: ") + names[left] + (vi ? "  /  Phải: " : "  /  Right: ") + names[right];
    image.alt = plane.value + " · " + pos + " · " + caption;
    status.textContent = pos + " · " + caption;
    if (axial && mode === "split") {
      const scores = [left, right].filter(key => key !== "gt")
        .map(key => names[key] + " " + item.psnr[key].toFixed(2) + " dB");
      status.append(document.createElement("br"), "PSNR " + (vi ? "so với ảnh gốc" : "vs GT") + " · " + scores.join(" / "));
    }
  };
  split.oninput = updateSplit;
  sample.onchange = plane.onchange = pair.onchange = draw;
  container.querySelectorAll("button[data-mode]").forEach(btn => {
    btn.onclick = () => { mode = btn.dataset.mode; draw(); };
  });
  zoom.onclick = () => {
    const enlarged = stage.classList.toggle("zoomed");
    zoom.textContent = enlarged ? (vi ? "Thu nhỏ" : "Fit") : (vi ? "Phóng 2×" : "2× zoom");
    zoom.setAttribute("aria-pressed", String(enlarged));
    const area = stage.parentElement;
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
    area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
  };
  expand.onclick = () => {
    expand.textContent = dialog.classList.toggle("full") ? (vi ? "Thu gọn" : "Restore") : (vi ? "Toàn màn hình" : "Full screen");
  };
  container.firstElementChild.onclick = () => { dialog.showModal(); draw(); };
  find("[data-close]").onclick = () => dialog.close();
  return container;
};
