import React, { useEffect, useState } from "react";

type TestProps = {
  title?: string;
};

export default function Test({ title = "Test" }: TestProps): React.ReactElement {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    console.log("Test component mounted");
    return () => {
      console.log("Test component unmounted");
    };
  }, []);

  return (
    <div style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}>
      <h3 style={{ margin: "0 0 8px 0" }}>{title}</h3>
      <p style={{ margin: "0 0 8px 0" }}>Count: {count}</p>
      <button
        onClick={() => setCount((c) => c + 1)}
        style={{
          padding: "6px 10px",
          borderRadius: 6,
          border: "1px solid #cbd5e1",
          background: "#fff",
          cursor: "pointer",
        }}
      >
        Increase
      </button>
    </div>
  );
}
