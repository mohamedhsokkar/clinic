import BaseChart from "./BaseChart";

const ExpensesByCategoryChart = ({ data = [] }) => {
  const option = {
    title: {
      text: "Expenses by Category",
      left: "center",
    },
    tooltip: {
      trigger: "axis",
    },
    xAxis: {
      type: "category",
      data: data.map((item) => item._id),
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        name: "Expenses",
        type: "bar",
        data: data.map((item) => item.total),
      },
    ],
  };

  return <BaseChart option={option} height={360} />;
};

export default ExpensesByCategoryChart;