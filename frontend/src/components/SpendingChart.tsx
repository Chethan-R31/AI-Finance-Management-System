import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SpendingChartProps {
  labels: string[];
  data: number[];
  incomeData?: number[];
  prediction?: number;
}

export function SpendingChart({ labels, data, incomeData, prediction }: SpendingChartProps) {
  // Prepare prediction data point
  const extendedLabels = [...labels];
  const extendedData = [...data];
  const extendedIncome = incomeData ? [...incomeData] : [];
  
  if (prediction !== undefined) {
    extendedLabels.push("Next Month (Est)");
    // Add nulls to separate the prediction line visually if needed, 
    // or just append it. Chart.js handles it.
    // For a continuous line, we just append.
    // But to make it distinct, we might want a separate dataset.
  }

  const chartData = {
    labels: extendedLabels,
    datasets: [
      {
        label: "Expenses",
        data: prediction !== undefined ? [...data, prediction] : data,
        borderColor: "hsl(346.8 77.2% 49.8%)", // Redish for expense
        backgroundColor: "hsl(346.8 77.2% 49.8% / 0.1)",
        tension: 0.4,
        fill: false,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "hsl(346.8 77.2% 49.8%)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        // Make the last point (prediction) dashed if we could, but dataset level style is easier
        segment: {
          borderDash: (ctx: any) => ctx.p0DataIndex >= data.length - 1 ? [6, 6] : undefined,
        }
      },
      ...(incomeData ? [{
        label: "Income",
        data: incomeData, // Income doesn't have prediction in this simple view
        borderColor: "hsl(142, 76%, 36%)", // Green for income
        backgroundColor: "hsl(142, 76%, 36%, 0.1)",
        tension: 0.4,
        fill: false,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "hsl(142, 76%, 36%)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      }] : []),
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      tooltip: {
        backgroundColor: "hsl(0, 0%, 9%)",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 12,
        displayColors: false,
        callbacks: {
          label: function (context: any) {
            return `₹${context.parsed.y.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "hsl(0, 0%, 90%)",
          drawBorder: false,
        },
        ticks: {
          callback: function (value: any) {
            return "₹" + value.toLocaleString();
          },
          color: "hsl(0, 0%, 45%)",
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "hsl(0, 0%, 45%)",
        },
      },
    },
  };

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Spending Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <Line data={chartData} options={options} />
      </CardContent>
    </Card>
  );
}
