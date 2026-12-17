import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pageUrl = process.argv[2];

if (!pageUrl || !URL.canParse(pageUrl) || !["http:", "https:"].includes(new URL(pageUrl).protocol)) {
  console.error("Usage: npm run qr -- https://username.github.io/repository/");
  process.exitCode = 1;
} else {
  const output = resolve(projectRoot, "public", "birthday-card-qr.png");
  await mkdir(dirname(output), { recursive: true });
  await QRCode.toFile(output, pageUrl, {
    width: 640,
    margin: 2,
    color: { dark: "#473b37", light: "#fff8f1" },
    errorCorrectionLevel: "H",
  });
  console.log(`QR code created: ${output}`);
  console.log(`Encoded URL: ${pageUrl}`);
}
