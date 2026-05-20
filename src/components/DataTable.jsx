/**
 * Editorial-style data table.
 *
 * Props:
 *   headers       - string[]
 *   rows          - any[][]
 *   priorityCol   - column index whose cells should be colored by priority
 *   accessMatrix  - if true, columns > 0 are colored by access level
 */
export default function DataTable({ headers, rows, priorityCol, accessMatrix }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-ink">
            {headers.map((h, i) => (
              <th
                key={i}
                className="text-right p-3 text-xs uppercase tracking-widest text-ink-soft font-medium font-mono"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-rule">
              {row.map((cell, j) => {
                let display = cell;

                if (priorityCol === j) {
                  const v = String(cell || "");
                  const colorCls = v.includes("גבוה")
                    ? "text-red-700"
                    : v.includes("בינוני")
                    ? "text-warm"
                    : "text-ink-mute";
                  display = (
                    <span
                      className={`text-xs uppercase tracking-widest font-mono ${colorCls}`}
                    >
                      {cell}
                    </span>
                  );
                }

                if (accessMatrix && j > 0) {
                  const v = String(cell || "");
                  const colorCls = v.includes("מלא")
                    ? "text-accent"
                    : v.includes("חלקי")
                    ? "text-warm"
                    : "text-ink-subtle";
                  display = (
                    <span
                      className={`text-xs uppercase tracking-widest font-mono ${colorCls}`}
                    >
                      {cell}
                    </span>
                  );
                }

                return (
                  <td key={j} className="p-3 text-ink-soft align-top">
                    {display}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
