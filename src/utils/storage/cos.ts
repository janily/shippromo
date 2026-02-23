import type { IStorage, StreamFileResponse } from "./storage.interface";

import COS from "cos-nodejs-sdk-v5";
import { privateEnv } from "~/config/privateEnv";

export class CosStorage implements IStorage {
  private readonly cos: COS;
  private readonly bucket: string;
  private readonly region: string;

  constructor() {
    const secretId = privateEnv.COS_SECRET_ID;
    const secretKey = privateEnv.COS_SECRET_KEY;
    const bucket = privateEnv.COS_BUCKET;
    const region = privateEnv.COS_REGION;

    if (!secretId || !secretKey || !bucket || !region) {
      throw new Error(
        "COS_SECRET_ID, COS_SECRET_KEY, COS_BUCKET, and COS_REGION must be set"
      );
    }

    this.bucket = bucket;
    this.region = region;
    this.cos = new COS({
      SecretId: secretId,
      SecretKey: secretKey,
      Protocol: "https:",
    });
  }

  async upload(
    key: string,
    data: Buffer,
    contentType: string = "application/octet-stream"
  ) {
    await new Promise<void>((resolve, reject) => {
      this.cos.putObject(
        {
          Bucket: this.bucket,
          Region: this.region,
          Key: key,
          Body: data,
          ContentType: contentType,
        },
        (err) => (err ? reject(err) : resolve())
      );
    });
  }

  async delete(key: string) {
    await new Promise<void>((resolve, reject) => {
      this.cos.deleteObject(
        {
          Bucket: this.bucket,
          Region: this.region,
          Key: key,
        },
        (err) => (err ? reject(err) : resolve())
      );
    });
  }

  async getStream(
    _key: string,
    _rangeHeader: string | null
  ): Promise<StreamFileResponse> {
    throw new Error(
      "getStream is not supported for COS. Use getPresignedUrl instead."
    );
  }

  async getPresignedUrl(key: string): Promise<string> {
    return new Promise((resolve, reject) => {
      this.cos.getObjectUrl(
        {
          Bucket: this.bucket,
          Region: this.region,
          Key: key,
          Sign: true,
          Expires: 3600,
        },
        (err, data) => (err ? reject(err) : resolve(data.Url))
      );
    });
  }

  async getPresignedUploadUrl(
    key: string,
    contentType: string = "application/octet-stream"
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      this.cos.getObjectUrl(
        {
          Bucket: this.bucket,
          Region: this.region,
          Key: key,
          Method: "PUT",
          Sign: true,
          Expires: 3600,
          Headers: { "Content-Type": contentType },
        },
        (err, data) => (err ? reject(err) : resolve(data.Url))
      );
    });
  }
}