export function Skeleton({ className = "", style = {} }) {
  return (
    <div
      className={`skeleton-shimmer ${className}`}
      style={{
        background: "var(--border-color)",
        borderRadius: "2px",
        ...style,
      }}
    />
  );
}

export function SkeletonText({ width = "100%" }) {
  return <Skeleton style={{ width, height: "14px" }} />;
}

export function SkeletonTitle({ width = "60%" }) {
  return <Skeleton style={{ width, height: "24px" }} />;
}

export function SkeletonCircle({ size = "40px" }) {
  return (
    <Skeleton style={{ width: size, height: size, borderRadius: "50%" }} />
  );
}
