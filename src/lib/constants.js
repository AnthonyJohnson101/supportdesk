export const STATUS = {
  open: "Open",
  in_progress: "In progress",
  waiting: "Waiting",
  resolved: "Resolved",
};
export const PRIORITY = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};
export const CATEGORIES = [
  "Access & accounts",
  "Hardware",
  "Network",
  "Software",
  "Other",
];
export const AGENTS = [
  { id: "tony", name: "Tony Johnson", initials: "TJ", color: "purple" },
  { id: "maya", name: "Maya Chen", initials: "MC", color: "blue" },
  { id: "alex", name: "Alex Rivera", initials: "AR", color: "orange" },
  { id: "sam", name: "Sam Patel", initials: "SP", color: "green" },
];
export const EMPTY_FILTERS = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  category: "all",
};
