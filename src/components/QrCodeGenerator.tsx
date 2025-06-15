"use client";
import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QRCodeGeneratorProps {
  link: string;
  filename?: string;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ link, filename = "qr-code" }) => {
  const [svgData, setSvgData] = useState<string | null>(null);

  useEffect(() => {
    if (link) {
      QRCode.toString(link, { type: "svg", margin: 2 })
        .then((svg: string) => setSvgData(svg))
        .catch((err: Error) => console.error("QR code SVG generation error:", err));
    }
  }, [link]);

  const downloadSvg = () => {
    if (!svgData) return;

    const blob = new Blob([svgData], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.svg`;
    a.click();

    URL.revokeObjectURL(url);
  };

  if (!svgData) return null;

  return (
    <div className="flex flex-col items-center space-y-2 mt-3">
      <button
        onClick={downloadSvg}
        className="w-full bg-gray-100 px-4 py-2 rounded text-gray-700 hover:bg-gray-200 transition"
      >
        تحميل QR
      </button>
    </div>
  );
};

export default QRCodeGenerator;
