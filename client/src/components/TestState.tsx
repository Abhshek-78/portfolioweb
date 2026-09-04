import { useState } from "react";

function TestState() {

  const [count, setCount] = useState(0);

  return (
    <div className="p-10 text-center">

      <h1 className="text-5xl">
        {count}
      </h1>

      <button
        onClick={() => setCount(count + 1)}
        className="mt-5 rounded-lg bg-cyan-500 px-6 py-3"
      >
        Increase
      </button>

    </div>
  );
}

export default TestState;