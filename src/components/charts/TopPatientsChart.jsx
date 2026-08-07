import BaseChart from "./BaseChart";

const TopPatientsChart = ({ data = {} }) => {
  const patients = [...(data.topPatients || [])].reverse();

  return (
    <BaseChart
      option={{
        title: {
          text: "Top 10 VIPs",
          subtext: "Total paid during the last 6 months",
          left: "center",
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          valueFormatter: (value) =>
            `EGP ${Number(value).toLocaleString()}`,
        },
        grid: {
          left: 20,
          right: 35,
          top: 75,
          bottom: 20,
          containLabel: true,
        },
        xAxis: {
          type: "value",
          axisLabel: {
            formatter: (value) => `EGP ${Number(value).toLocaleString()}`,
          },
        },
        yAxis: {
          type: "category",
          data: patients.map((patient) => patient.name),
          axisLabel: { width: 140, overflow: "truncate" },
        },
        series: [
          {
            name: "Total paid",
            type: "bar",
            data: patients.map((patient) => patient.totalPaid),
            label: {
              show: true,
              position: "right",
              formatter: ({ value }) => Number(value).toLocaleString(),
            },
          },
        ],
      }}
      height={420}
    />
  );
};

export default TopPatientsChart;
