"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type SpChartData = {
  date: string
  sp1: number
  sp2: number
  sp3: number
}

const chartConfig = {
  sp1: {
    label: "SP 1 (1–30 hari)",
    color: "var(--chart-1)",
  },
  sp2: {
    label: "SP 2 (31–60 hari)",
    color: "var(--chart-2)",
  },
  sp3: {
    label: "SP 3 (>60 hari)",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

export function ChartAreaInteractive({ data }: { data: SpChartData[] }) {
  const isMobile = useIsMobile()
  const [monthRange, setMonthRange] = React.useState("6")

  React.useEffect(() => {
    if (isMobile) setMonthRange("3")
  }, [isMobile])

  const filteredData = React.useMemo(() => {
    const n = Number(monthRange)
    return data.slice(-n)
  }, [data, monthRange])

  const total = React.useMemo(
    () => filteredData.reduce((acc, d) => acc + d.sp1 + d.sp2 + d.sp3, 0),
    [filteredData]
  )

  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardTitle>Distribusi Surat Peringatan</CardTitle>
        <CardDescription>
          <span className="@[540px]/card:block hidden">
            Total {total} SP dalam {monthRange} bulan terakhir
          </span>
          <span className="@[540px]/card:hidden">{monthRange} bulan terakhir</span>
        </CardDescription>
        <div className="absolute right-4 top-4">
          <ToggleGroup
            type="single"
            value={monthRange}
            onValueChange={(v) => v && setMonthRange(v)}
            variant="outline"
            className="@[767px]/card:flex hidden"
          >
            <ToggleGroupItem value="3" className="h-8 px-2.5">3 bulan</ToggleGroupItem>
            <ToggleGroupItem value="6" className="h-8 px-2.5">6 bulan</ToggleGroupItem>
            <ToggleGroupItem value="12" className="h-8 px-2.5">12 bulan</ToggleGroupItem>
          </ToggleGroup>
          <Select value={monthRange} onValueChange={setMonthRange}>
            <SelectTrigger className="@[767px]/card:hidden flex w-36" aria-label="Pilih rentang">
              <SelectValue placeholder="6 bulan" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="3" className="rounded-lg">3 bulan</SelectItem>
              <SelectItem value="6" className="rounded-lg">6 bulan</SelectItem>
              <SelectItem value="12" className="rounded-lg">12 bulan</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillSp1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-sp1)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-sp1)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="fillSp2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-sp2)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-sp2)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="fillSp3" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-sp3)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-sp3)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Area
              dataKey="sp3"
              type="natural"
              fill="url(#fillSp3)"
              stroke="var(--color-sp3)"
              stackId="a"
            />
            <Area
              dataKey="sp2"
              type="natural"
              fill="url(#fillSp2)"
              stroke="var(--color-sp2)"
              stackId="a"
            />
            <Area
              dataKey="sp1"
              type="natural"
              fill="url(#fillSp1)"
              stroke="var(--color-sp1)"
              stackId="a"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
