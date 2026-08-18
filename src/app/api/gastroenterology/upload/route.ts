import { NextRequest, NextResponse } from 'next/server';
import { S3Storage } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: '未提供文件' }, { status: 400 });
    }

    // 校验文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: '仅支持 JPEG/PNG/GIF/WebP 格式图片' }, { status: 400 });
    }

    // 校验文件大小（最大 10MB）
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: '图片大小不能超过 10MB' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 生成安全的文件名
    const safeName = `chat/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${file.name.split('.').pop() ?? 'jpg'}`;

    const storage = new S3Storage({
      endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
      accessKey: '',
      secretKey: '',
      bucketName: process.env.COZE_BUCKET_NAME,
      region: 'cn-beijing',
    });

    const actualKey = await storage.uploadFile({
      fileContent: buffer,
      fileName: safeName,
      contentType: file.type,
    });

    // 生成 7 天有效期的签名 URL
    const signedUrl = await storage.generatePresignedUrl({
      key: actualKey,
      expireTime: 604800, // 7 天
    });

    return NextResponse.json({
      url: signedUrl,
      key: actualKey,
    });
  } catch (err) {
    console.error('图片上传失败:', err);
    return NextResponse.json({ error: '图片上传失败' }, { status: 500 });
  }
}