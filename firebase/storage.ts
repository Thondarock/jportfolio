export type CloudinaryFolder = "photos" | "videos" | "thumbnails" | "profile";

export interface UploadResult {
  url: string;
  publicId: string;
}

function resourceType(folder: CloudinaryFolder): "image" | "video" | "auto" {
  if (folder === "videos") return "video";
  return "image"; // photos, thumbnails, profile → image
}

/**
 * Upload a File to Cloudinary via the unsigned upload API.
 * Returns the secure HTTPS URL and the public_id.
 */
export async function uploadToCloudinary(
  file: File,
  folder: CloudinaryFolder,
  onProgress?: (pct: number) => void
): Promise<UploadResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Missing NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME or NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local"
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const resType = resourceType(folder);
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resType}/upload`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        onProgress?.(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (!data.secure_url) {
            reject(new Error(`Cloudinary error: ${xhr.responseText}`));
            return;
          }
          resolve({ url: data.secure_url, publicId: data.public_id });
        } catch {
          reject(new Error("Failed to parse Cloudinary response"));
        }
      } else {
        let errMsg = `Upload failed (${xhr.status})`;
        try {
          const errData = JSON.parse(xhr.responseText);
          errMsg = errData?.error?.message ?? errMsg;
        } catch {}
        reject(new Error(errMsg));
      }
    });

    xhr.addEventListener("error", () => reject(new Error("Network error during upload")));
    xhr.addEventListener("abort", () => reject(new Error("Upload aborted")));

    xhr.open("POST", url);
    xhr.send(formData);
  });
}
