type DebuggerProps = {
  data: unknown;
};

const Debug = ({ data }: DebuggerProps) => {
  return (
    <div className="bg-orange-400 w-full p-1">
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

export default Debug;
