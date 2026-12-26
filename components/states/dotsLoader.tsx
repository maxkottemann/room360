export function DotsLoader() {
  return (
    <div className="flex items-center justify-center gap-1.5 py-10" aria-label="Laden">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className="h-2 w-2 animate-bounce rounded-full bg-primary/60"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </div>
  );
}
