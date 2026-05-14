import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { createS3Client, deleteFileFromR2, uploadFileToR2 } from "../migration/shared/r2-helpers";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");
const SITE_ASSETS_ROOT = path.join(PROJECT_ROOT, "public", "assets", "site");
const MAX_BYTES = 400 * 1024;
const NAME_SUFFIX = "23";
const BUCKET_NAME = process.env.R2_BUCKET_NAME || "fruitfulvines-website-media";

type AssetPlan = {
  oldRelativePath: string;
  newRelativePath: string;
  oldAbsolutePath: string;
  newAbsolutePath: string;
  oldKey: string;
  newKey: string;
};

const oversizedAssets = [
  "about/GrowingMinds.webp",
  "gallery/school/g-03.webp",
  "gallery/school/g-04.webp",
  "gallery/school/g-05.webp",
  "gallery/school/g-06.webp",
  "gallery/school/g-08.webp",
  "gallery/school/g-11.webp",
  "home/ChooseRightStageCollege.webp",
  "home/ChooseRightStageNursery.webp",
  "home/EnrolYourChild.webp",
  "home/SchoolBuiltOnPurpose2.webp",
  "home/Team.webp",
  "programs/nursery.webp",
  "programs/team.webp",
  "team/team-professionals.webp",
] as const;

function buildPlan(relativePath: string): AssetPlan {
  const parsed = path.parse(relativePath);
  const newRelativePath = path.join(parsed.dir, `${parsed.name}-${NAME_SUFFIX}${parsed.ext}`);
  return {
    oldRelativePath: relativePath,
    newRelativePath,
    oldAbsolutePath: path.join(SITE_ASSETS_ROOT, relativePath),
    newAbsolutePath: path.join(SITE_ASSETS_ROOT, newRelativePath),
    oldKey: `site/${relativePath.split(path.sep).join("/")}`,
    newKey: `site/${newRelativePath.split(path.sep).join("/")}`,
  };
}

async function optimizeToTarget(srcPath: string, destPath: string): Promise<{ sizeBytes: number; width: number | null; quality: number }> {
  const metadata = await sharp(srcPath).metadata();
  const widths = Array.from(
    new Set(
      [metadata.width, 2200, 1800, 1600, 1400, 1200, 1000, 800]
        .filter((width): width is number => Boolean(width))
        .map((width) => Math.min(width, metadata.width || width))
        .filter((width, index, values) => values.indexOf(width) === index)
        .sort((a, b) => b - a)
    )
  );
  const qualities = [82, 76, 70, 64, 58, 52, 46, 40];

  let bestBuffer: Buffer | null = null;
  let bestWidth: number | null = null;
  let bestQuality = qualities[qualities.length - 1];

  for (const width of widths) {
    for (const quality of qualities) {
      const buffer = await sharp(srcPath)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer();

      if (!bestBuffer || buffer.length < bestBuffer.length) {
        bestBuffer = buffer;
        bestWidth = width;
        bestQuality = quality;
      }

      if (buffer.length <= MAX_BYTES) {
        await mkdir(path.dirname(destPath), { recursive: true });
        await writeFile(destPath, buffer);
        return { sizeBytes: buffer.length, width, quality };
      }
    }
  }

  if (!bestBuffer) {
    throw new Error(`Failed to optimize ${srcPath}`);
  }

  await mkdir(path.dirname(destPath), { recursive: true });
  await writeFile(destPath, bestBuffer);
  return { sizeBytes: bestBuffer.length, width: bestWidth, quality: bestQuality };
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env var: ${name}`);
  }
  return value;
}

async function run(): Promise<void> {
  const doExecute = process.argv.includes("--execute");
  const doUpload = process.argv.includes("--upload");
  const uploadOnly = process.argv.includes("--upload-only");
  const plans = oversizedAssets.map(buildPlan);

  console.log(`Mode: ${doUpload ? "optimize + rename + delete + upload" : uploadOnly ? "delete + upload" : doExecute ? "optimize + rename" : "dry-run"}`);
  console.log(`Target max size: ${MAX_BYTES} bytes`);
  console.log(`Suffix: -${NAME_SUFFIX}`);
  console.log("");

  for (const plan of plans) {
    const displayPath = uploadOnly ? plan.newAbsolutePath : plan.oldAbsolutePath;
    const sourceStats = await stat(displayPath);
    console.log(`  ${plan.oldRelativePath} -> ${plan.newRelativePath} (${sourceStats.size} bytes)`);
  }

  if (!doExecute && !doUpload && !uploadOnly) {
    console.log("\nDry run. Re-run with --execute to optimize locally, --upload to optimize and sync R2, or --upload-only after local optimization.");
    return;
  }

  const uploadResults: Array<AssetPlan & { sizeBytes: number }> = [];

  if (!uploadOnly) {
    for (const plan of plans) {
      const result = await optimizeToTarget(plan.oldAbsolutePath, plan.newAbsolutePath);
      uploadResults.push({ ...plan, sizeBytes: result.sizeBytes });
      console.log(`  OPTIMIZED ${plan.newRelativePath} (${result.sizeBytes} bytes, width=${result.width ?? "orig"}, quality=${result.quality})`);
    }

    for (const plan of plans) {
      await rm(plan.oldAbsolutePath);
    }
  } else {
    for (const plan of plans) {
      const resultStats = await stat(plan.newAbsolutePath);
      uploadResults.push({ ...plan, sizeBytes: resultStats.size });
    }
  }

  if (!doUpload && !uploadOnly) {
    console.log("\nLocal optimization complete. Update references before deploying.");
    return;
  }

  const accountId = requiredEnv("R2_ACCOUNT_ID");
  const accessKeyId = requiredEnv("R2_ACCESS_KEY_ID");
  const secretAccessKey = requiredEnv("R2_SECRET_ACCESS_KEY");
  const publicUrl = requiredEnv("R2_PUBLIC_URL");
  const endpoint = process.env.R2_ENDPOINT || `https://${accountId}.r2.cloudflarestorage.com`;
  const client = createS3Client({ endpoint, accessKeyId, secretAccessKey });

  console.log(`\nDeleting ${plans.length} old R2 object(s) from ${BUCKET_NAME}...`);
  for (const plan of plans) {
    await deleteFileFromR2(client, BUCKET_NAME, plan.oldKey);
    console.log(`  DELETED ${plan.oldKey}`);
  }

  console.log(`\nUploading ${plans.length} new R2 object(s) to ${BUCKET_NAME}...`);
  for (const result of uploadResults) {
    await uploadFileToR2(client, BUCKET_NAME, result.newKey, result.newAbsolutePath, "image/webp", result.sizeBytes);
    console.log(`  UPLOADED ${publicUrl.replace(/\/+$/, "")}/${result.newKey}`);
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
