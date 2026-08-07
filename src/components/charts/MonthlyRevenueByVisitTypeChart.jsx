import BaseChart from "./BaseChart";

const revenueLabel = (type) => `Revenue - ${type}`;
const expenseLabel = (category) => `Expense - ${category}`;

const formatLegendLabel = (name) =>
  name.replace(/^Revenue - /, "").replace(/^Expense - /, "");

const MonthlyRevenueByVisitTypeChart = ({ data = [] }) => {
  const revenueData = Array.isArray(data) ? data : data.revenueByVisitType || [];
  const expenseData = Array.isArray(data) ? [] : data.expensesByCategory || [];
  const months = Array.isArray(data) ? [] : data.months || [];
  const monthLabels = months.map((month) =>
    new Intl.DateTimeFormat("en", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    }).format(new Date(`${month}-01T00:00:00Z`))
  );
  const visitTypes = [...new Set(revenueData.map((row) => row._id.visitType))];
  const expenseCategories = [
    ...new Set(expenseData.map((row) => row._id.category)),
  ];

  const series = visitTypes.map((type) => ({
    name: revenueLabel(type),
    type: "bar",
    stack: "revenue",
    barGap: "35%",
    emphasis: {
      focus: "series",
    },
    data: months.map((month) => {
      const item = revenueData.find(
        (row) => row._id.month === month && row._id.visitType === type
      );

      return item ? item.revenue : 0;
    }),
  }));

  const expenseSeries = expenseCategories.map((category) => ({
    name: expenseLabel(category),
    type: "bar",
    stack: "expenses",
    emphasis: {
      focus: "series",
    },
    data: months.map((month) => {
      const item = expenseData.find(
        (row) => row._id.month === month && row._id.category === category
      );

      return item ? item.total : 0;
    }),
  }));

  const revenueLegendItems = visitTypes.map(revenueLabel);
  const expenseLegendItems = expenseCategories.map(expenseLabel);

  const option = {
    title: {
      text: "Monthly Revenue and Expenses",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow",
      },
      formatter: (params) => {
        const rows = params.map(
          (item) =>
            `${item.marker}${formatLegendLabel(item.seriesName)}: ${item.value}`
        );

        return [params[0]?.axisValue, ...rows].join("<br />");
      },
    },
    legend: [
      {
        data: revenueLegendItems,
        bottom: 26,
        formatter: formatLegendLabel,
      },
      {
        data: expenseLegendItems,
        bottom: 0,
        formatter: formatLegendLabel,
      },
    ],
    grid: {
      left: 20,
      right: 20,
      bottom: 88,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: monthLabels,
    },
    yAxis: {
      type: "value",
    },
    series: [...series, ...expenseSeries],
  };

  return <BaseChart option={option} height={380} />;
};

export default MonthlyRevenueByVisitTypeChart;
