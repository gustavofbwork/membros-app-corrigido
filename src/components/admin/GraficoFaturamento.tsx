"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export function GraficoFaturamento({ dados }: { dados: { dia: string; valor: number }[] }) {
  return (
    <div style={{ width: "100%", height: 220 }}>
      <ResponsiveContainer>
        <BarChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#232A35" vertical={false} />
          <XAxis
            dataKey="dia"
            tick={{ fill: "#5F5E5A", fontSize: 11 }}
            axisLine={{ stroke: "#232A35" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#5F5E5A", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={40}
            tickFormatter={(v) => `R$${v}`}
          />
          <Tooltip
            contentStyle={{
              background: "#161B23",
              border: "1px solid #232A35",
              borderRadius: 4,
              fontSize: 12,
              color: "#EDE7DA",
            }}
            formatter={(valor: number) => [
              valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
              "Faturamento",
            ]}
            labelStyle={{ color: "#B98D3E" }}
          />
          <Bar dataKey="valor" fill="#B98D3E" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
