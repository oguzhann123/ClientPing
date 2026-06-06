type SimpleTableProps = {
  headers: string[];
  rows: string[][];
};

export function SimpleTable({ headers, rows }: SimpleTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="text-[#68716b]">
          <tr className="border-b border-line">
            {headers.map((header) => (
              <th className="py-3 font-semibold" key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className="border-b border-line" key={row.join("-")}>
              {row.map((cell) => (
                <td className="py-3 pr-4" key={cell}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
