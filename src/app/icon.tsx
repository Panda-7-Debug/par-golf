import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 512,
          height: 512,
          background: "#0F3D24",
          borderRadius: 112,
          display: "flex",
        }}
      >
        <svg
          width="512"
          height="512"
          viewBox="0 0 512 512"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g fill="#FAFAF8">
            <rect x="178" y="100" width="14" height="320" rx="7" />
            <path d="M192 105 L370 145 L300 178 L370 210 L192 178 Z" />
            <circle cx="265" cy="410" r="20" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
