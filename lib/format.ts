const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
});

export const formatDateTime = (date: Date) => dateTimeFormatter.format(date);

export const formatDate = (date: Date) => dateFormatter.format(date);
