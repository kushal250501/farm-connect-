export default function OrdersChart({
  data,
}: {
  data: { date: string; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="flex h-32 items-end gap-2">
      {data.map((d) => (
        <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex h-24 w-full items-end">
            <div
              className="w-full rounded-t-md bg-primary/80 transition-all"
              style={{
                height: `${Math.max(4, (d.count / max) * 100)}%`,
              }}
              title={`${d.count} order${d.count === 1 ? "" : "s"}`}
            />
          </div>
          <span className="text-[10px] text-muted-foreground">
            {new Date(d.date).toLocaleDateString("en-GB", {
              weekday: "narrow",
            })}
          </span>
        </div>
      ))}
    </div>
  );
}
