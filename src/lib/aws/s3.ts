import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export interface UploadToS3Options {
  buffer: Buffer;
  fileName: string;
  contentType: string;
  bucketName?: string;
  folder?: string;
}

export interface UploadResult {
  url: string;
  key: string;
}

export async function uploadToS3({
  buffer,
  fileName,
  contentType,
  bucketName = process.env.AWS_S3_BUCKET_NAME!,
  folder = 'uploads',
}: UploadToS3Options): Promise<UploadResult> {
  const fileExtension = fileName.split('.').pop();
  const uniqueFileName = `${uuidv4()}.${fileExtension}`;
  const key = folder ? `${folder}/${uniqueFileName}` : uniqueFileName;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    ACL: 'public-read',
  });

  await s3Client.send(command);

  const url = `https://${bucketName}.s3.${
    process.env.AWS_REGION || 'us-east-1'
  }.amazonaws.com/${key}`;

  return { url, key };
}
