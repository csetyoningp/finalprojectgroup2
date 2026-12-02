import React, { useState } from 'react';

interface MatrixTableProps {
  rowLabels: string[];
  colLabels: string[];
  values: number[][];
  precision?: number;
  highlightRowIndex?: number | null;
  caption?: string;
}

export const MatrixTable: React.FC<MatrixTableProps> = ({
  rowLabels,
  colLabels,
  values,
  precision = 0,
  highlightRowIndex = null,
  caption,
}) => {
  const [hoverCell, setHoverCell] = useState<{ r: number; c: number } | null>(
    null,
  );

  if (rowLabels.length === 0 || colLabels.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#6C0820]/20 bg-[#FAF2F2]/60 p-6 text-center text-sm text-[#5B4B56]">
        No matrix entries to display. Add vertices and edges in Graph Playground.
      </div>
    );
  }

  const formatVal = (v: number) => {
    if (precision === 0 && Number.isInteger(v)) return String(v);
    return Number(v.toFixed(precision)).toString();
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-[#6C0820]/12 bg-white">
      {caption && (
        <div className="border-b border-[#6C0820]/10 bg-[#FAF2F2]/70 px-3.5 py-2 text-xs font-medium text-[#3D5D91]">
          {caption}
        </div>
      )}
      <table className="w-full border-collapse font-mono text-xs">
        <thead>
          <tr className="bg-[#F2DCDB]/50 text-[#6C0820]">
            <th className="sticky left-0 z-10 border-b border-r border-[#6C0820]/12 bg-[#F2DCDB]/85 px-3 py-2 text-left font-bold">
              v \ col
            </th>
            {colLabels.map((col, c) => (
              <th
                key={`${col}-${c}`}
                className={`whitespace-nowrap border-b border-[#6C0820]/12 px-2.5 py-2 text-center font-semibold transition-colors ${
                  hoverCell?.c === c
                    ? 'bg-[#5A86CB]/20 text-[#3D5D91]'
                    : 'text-[#3D5D91]'
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowLabels.map((row, r) => {
            const isActiveRow =
              highlightRowIndex === r || hoverCell?.r === r;
            return (
              <tr
                key={`${row}-${r}`}
                className={`transition-colors ${
                  highlightRowIndex === r
                    ? 'bg-[#F2AEBC]/20'
                    : isActiveRow
                      ? 'bg-[#FAF2F2]'
                      : 'hover:bg-[#FAF2F2]/70'
                }`}
              >
                <th
                  className={`sticky left-0 z-10 whitespace-nowrap border-r border-b border-[#6C0820]/10 px-3 py-2 text-left font-bold ${
                    highlightRowIndex === r
                      ? 'bg-[#6C0820] text-white'
                      : isActiveRow
                        ? 'bg-[#F2DCDB] text-[#6C0820]'
                        : 'bg-[#FCF6F6] text-[#6C0820]'
                  }`}
                >
                  {row}
                </th>
                {colLabels.map((_, c) => {
                  const val = values[r]?.[c] ?? 0;
                  const isZero = Math.abs(val) < 1e-9;
                  const isNeg = val < 0;
                  const isCross = hoverCell?.r === r && hoverCell?.c === c;
                  const isColHover = hoverCell?.c === c;

                  return (
                    <td
                      key={`${r}-${c}`}
                      onMouseEnter={() => setHoverCell({ r, c })}
                      onMouseLeave={() => setHoverCell(null)}
                      className={`border-b border-[#6C0820]/8 px-2.5 py-2 text-center transition-colors ${
                        isCross
                          ? 'bg-[#6C0820] font-bold text-white'
                          : isColHover
                            ? 'bg-[#5A86CB]/12'
                            : ''
                      } ${
                        isCross
                          ? ''
                          : isZero
                            ? 'text-[#9B8D96]'
                            : isNeg
                              ? 'font-semibold text-[#C62845]'
                              : 'font-semibold text-[#3D5D91]'
                      }`}
                    >
                      {formatVal(val)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
