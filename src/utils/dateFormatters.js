const isValidDate = (dateValue) => {
  if (!dateValue) return false;

  const date = new Date(dateValue);
  return !Number.isNaN(date.getTime());
};

export const formatDate = (dateValue) => {
  if (!isValidDate(dateValue)) return "-";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date(dateValue))
    .replaceAll(" ", "/");
};

export const formatTime = (dateValue) => {
  if (!isValidDate(dateValue)) return "-";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(dateValue));
};

export const formatDateTime = (dateValue) => {
  if (!isValidDate(dateValue)) return "-";

  return `${formatDate(dateValue)} ${formatTime(dateValue)}`;
};