/**
 * Exports an SVG element to a file.
 * @param {SVGElement} svgElement - The SVG DOM element to export.
 * @param {string} fileName - The name of the file (without extension).
 * @param {string} format - 'svg' or 'png'.
 * @param {number} scale - Scaling factor for PNG (1, 2, 4 etc).
 */
export const exportChart = (svgElement, fileName, format = 'png', scale = 2) => {
    if (!svgElement) return;

    if (format === 'svg') {
        const serializer = new XMLSerializer();
        const source = serializer.serializeToString(svgElement);

        // Add name spaces.
        if (!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
            source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
        }
        if (!source.match(/^<svg[^>]+xmlns:xlink="http\:\/\/www\.w3\.org\/1999\/xlink"/)) {
            source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
        }

        const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);

        downloadLink(url, `${fileName}.svg`);
    } else {
        // PNG Export
        const serializer = new XMLSerializer();
        const str = serializer.serializeToString(svgElement);
        const img = new Image();
        const svgBlob = new Blob([str], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);

        img.onload = function () {
            const canvas = document.createElement('canvas');
            const bbox = svgElement.getBoundingClientRect();
            canvas.width = bbox.width * scale;
            canvas.height = bbox.height * scale;

            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);

            // Fill white background for PNG (SVG is transparent by default)
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, bbox.width, bbox.height);

            ctx.drawImage(img, 0, 0);

            const pngUrl = canvas.toDataURL("image/png");
            downloadLink(pngUrl, `${fileName}.png`);
            URL.revokeObjectURL(url);
        };
        img.src = url;
    }
};

const downloadLink = (url, name) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
