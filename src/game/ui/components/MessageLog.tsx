type MessageLogProps = {
  messages: string[];
};

export function MessageLog({ messages }: MessageLogProps) {
  return (
    <div className="mt-3 max-h-16 overflow-y-auto rounded border border-stone-800/80 bg-stone-950/75 p-2 text-sm text-stone-300 shadow-inner shadow-black/60">
      {messages.slice(-3).map((message) => (
        <p className="animate-[message-rise_220ms_ease-out]" key={message}>
          {message}
        </p>
      ))}
    </div>
  );
}
