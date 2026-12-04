// All tables use the same scale in percentage points, including daily fund moves.
(() => {
  const gain = [177, 23, 44];
  const loss = [18, 75, 156];
  const plainPercent = /^([+−-]?[\d,]+(?:\.\d+)?)%$/;
  const dailyMove = /^([▲▼]?)\s*[+−-]?[\d,]+(?:\.\d+)?\s*\(([+−-]?[\d,]+(?:\.\d+)?)%\)$/;

  function percentage(text) {
    const plain = plainPercent.exec(text);
    const move = dailyMove.exec(text);
    if (!plain && !move) return null;
    const value = Number((plain ? plain[1] : move[2]).replaceAll(',', '').replace('−', '-'));
    return move?.[1] === '▼' ? -Math.abs(value) : value;
  }

  function luminance(rgb) {
    const linear = rgb.map(channel => {
      const s = channel / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  for (const cell of document.querySelectorAll('[data-return-table] tbody td:not(:first-child)')) {
    const value = percentage(cell.textContent.trim());
    if (!Number.isFinite(value)) continue;

    const size = Math.abs(value);
    const intensity = size / (size + 10);
    const hue = value < 0 ? loss : gain;
    const rgb = hue.map(channel => Math.round(255 + (channel - 255) * intensity));
    const brightness = luminance(rgb);
    let ink = '#182032';
    if (value !== 0) {
      const dark = value < 0 ? [7, 41, 85] : [91, 12, 27];
      ink = (brightness + 0.05) / (luminance(dark) + 0.05) >= 4.5
        ? 'rgb(' + dark.join(',') + ')'
        : (brightness > 0.179 ? '#000' : '#fff');
    }
    cell.style.backgroundColor = 'rgb(' + rgb.join(',') + ')';
    cell.style.color = ink;
  }
})();
