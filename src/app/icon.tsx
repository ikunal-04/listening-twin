import { ImageResponse } from "next/og";
import { MARK_DATA_URI } from "@/lib/mark";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<img src={MARK_DATA_URI} width={512} height={512} alt="" />, size);
}
