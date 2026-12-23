import express from "express";
import cors from "cors";
import "dotenv/config";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const Bucket = process.env.S3_BUCKET;

// Basic path sanitization so usernames can't escape prefixes
function cleanSegment(value = "") {
  return value.replace(/[^a-zA-Z0-9_-]/g, "").trim();
}

// 1. Create a folder marker object: <username>/
app.post("/folder", async (req, res) => {
  const user = cleanSegment(req.body?.username);
  if (!user) return res.status(400).json({ error: "Invalid username" });

  await s3.send(
    new PutObjectCommand({
      Bucket,
      Key: `${user}/`,
      Body: "",
    })
  );
  res.json({ folder: `${user}/` });
});

// 2. List files under <username>/
app.get("/files", async (req, res) => {
  const user = cleanSegment(req.query?.user);
  if (!user) return res.status(400).json({ error: "Missing user" });

  const out = await s3.send(
    new ListObjectsV2Command({
      Bucket,
      Prefix: `${user}/`,
    })
  );

  const files = (out.Contents || [])
    .map((obj) => obj.Key)
    .filter((key) => key && !key.endsWith("/"));

  res.json({ files });
});

// 3. Presigned PUT URL for uploading into <username>/<filename>
app.post("/upload-url", async (req, res) => {
  const user = cleanSegment(req.body?.username);
  const rawName = String(req.body?.filename || "").replace(/[^a-zA-Z0-9._-]/g, "_");
  if (!user || !rawName) return res.status(400).json({ error: "username and filename required" });

  const Key = `${user}/${rawName}`;
  const command = new PutObjectCommand({
    Bucket,
    Key,
    ContentType: req.body?.contentType || "application/octet-stream",
  });

  const url = await getSignedUrl(s3, command, { expiresIn: 300 });
  res.json({ key: Key, url });
});

// 4. Presigned GET URL for retrieving a file
app.get("/download-url", async (req, res) => {
  const key = String(req.query?.key || "");
  if (!key || key.includes("..")) return res.status(400).json({ error: "Invalid key" });

  const command = new GetObjectCommand({ Bucket, Key: key });
  const url = await getSignedUrl(s3, command, { expiresIn: 300 });
  res.json({ url });
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`Backend listening on http://localhost:${process.env.PORT || 4000}`);
});