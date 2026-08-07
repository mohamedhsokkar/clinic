import BaseChart from "./BaseChart";

const formatMonth = (month) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));

const NewPatientsBySourceChart = ({ data = {} }) => {
  const months = data.months || [];
  const rows = data.newPatientsBySource || [];
  const sources = [...new Set(rows.map((row) => row._id.source))];
  const series = sources.map((source) => ({
    name: source,
    type: "bar",
    stack: "patients",
    emphasis: { focus: "series" },
    data: months.map((month) => {
      const item = rows.find(
        (row) => row._id.month === month && row._id.source === source
      );
      return item?.patientsCount || 0;
    }),
  }));

  return (
    <BaseChart
      option={{
        title: { text: "New Patients by Referral Source", left: "center" },
        tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
        legend: { type: "scroll", bottom: 0 },
        grid: {
          left: 20,
          right: 20,
          bottom: 70,
          containLabel: true,
        },
        xAxis: { type: "category", data: months.map(formatMonth) },
        yAxis: { type: "value", minInterval: 1 },
        series,
      }}
      height={380}
    />
  );
};

export default NewPatientsBySourceChart;
