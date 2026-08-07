import BaseChart from "./BaseChart";

const VisitsByTypeChart = ({ data = [] }) => {
  const option = {
    title: {
      text: "Visits by Type",
      left: "center",
    },
    tooltip: {
      trigger: "item",
    },
    legend: {
      bottom: 0,
    },
    series: [
      {
        name: "Visits",
        type: "pie",
        radius: "60%",
        data: data.map((item) => ({
          name: item._id,
          value: item.count,
        })),
      },
    ],
  };

  return <BaseChart option={option} height={360} />;
};

export default VisitsByTypeChart;