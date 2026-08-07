import ReactECharts from "echarts-for-react";

const BaseChart = ({ option, height = 350 }) => {
  const themedOption = {
    color: ["#185FA5", "#1D9E75", "#EF9F27", "#E24B4A", "#8B5CF6", "#F59E0B"],
    textStyle: {
      color: "#1F2937",
      fontFamily: "Inter, system-ui, sans-serif",
    },
    tooltip: {
      backgroundColor: "rgba(255, 255, 255, 0.96)",
      borderColor: "#E5E7EB",
      textStyle: {
        color: "#1F2937",
        fontSize: 12,
      },
      ...(option.tooltip || {}),
    },
    ...option,
  };

  return (
    <ReactECharts
      option={themedOption}
      style={{ height, width: "100%" }}
      notMerge={true}
      lazyUpdate={true}
    />
  );
};

export default BaseChart;
