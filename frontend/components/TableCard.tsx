"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface TableCardProps {
  title: string;
  subtitle: string;
  rows: Array<{
    region: string;
    revenue?: number;
    growth?: number;
    orders?: number;
  }>;
}

export const TableCard = ({ title, subtitle, rows }: TableCardProps) => {
  const formatCurrency = (value: number | undefined | null) => {
    if (value === undefined || value === null || isNaN(value)) {
      return "N/A";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatGrowth = (value: number | undefined | null) => {
    if (value === undefined || value === null || isNaN(value)) {
      return "N/A";
    }
    const sign = value >= 0 ? "+" : "";
    return `${sign}${value.toFixed(1)}%`;
  };

  return (
    <Card className="bg-white shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Region</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">Growth</TableHead>
              <TableHead className="text-right">Orders</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{row.region}</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(row.revenue)}
                </TableCell>
                <TableCell
                  className={`text-right ${
                    row.growth !== undefined && row.growth !== null && row.growth >= 0 
                      ? "text-green-600" 
                      : row.growth !== undefined && row.growth !== null 
                        ? "text-red-600" 
                        : ""
                  }`}
                >
                  {formatGrowth(row.growth)}
                </TableCell>
                <TableCell className="text-right">
                  {row.orders !== undefined && row.orders !== null
                    ? row.orders.toLocaleString()
                    : "N/A"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
