'use client'

import React from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

interface DataPoint {
  label: string
  value: number
}

interface ChartData {
  chart_type: string
  title: string
  x_axis_label: string
  y_axis_label: string
  data_points: DataPoint[]
}

interface ChartRendererProps {
  charts: ChartData[]
}

const CHART_COLORS = [
  'hsl(160, 85%, 35%)',
  'hsl(45, 95%, 50%)',
  'hsl(280, 65%, 55%)',
  'hsl(200, 70%, 50%)',
  'hsl(340, 75%, 55%)',
  'hsl(120, 60%, 45%)',
]

export default function ChartRenderer({ charts }: ChartRendererProps) {
  if (!Array.isArray(charts) || charts.length === 0) return null

  return (
    <div className="space-y-6">
      {charts.map((chart, idx) => {
        const dataPoints = Array.isArray(chart?.data_points) ? chart.data_points : []
        const data = dataPoints.map(dp => ({
          name: dp?.label ?? '',
          value: typeof dp?.value === 'number' ? dp.value : 0
        }))

        if (data.length === 0) return null

        const chartType = (chart?.chart_type ?? 'bar').toLowerCase()

        return (
          <div key={idx} className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[14px] p-5">
            <h4 className="text-sm font-semibold text-foreground mb-4">{chart?.title ?? 'Chart'}</h4>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'pie' ? (
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {data.map((_, i) => (
                        <Cell key={`cell-${i}`} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                ) : chartType === 'line' ? (
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 28%, 88%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} label={{ value: chart?.x_axis_label ?? '', position: 'bottom', fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} label={{ value: chart?.y_axis_label ?? '', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="value" stroke={CHART_COLORS[0]} strokeWidth={2} dot={{ fill: CHART_COLORS[0] }} />
                  </LineChart>
                ) : (
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 28%, 88%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} label={{ value: chart?.x_axis_label ?? '', position: 'bottom', fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} label={{ value: chart?.y_axis_label ?? '', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]}>
                      {data.map((_, i) => (
                        <Cell key={`cell-${i}`} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )
      })}
    </div>
  )
}
