export const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();

    if (statusLower === "failed") return "red";
    if (statusLower === "pending") return "amber";
    if (statusLower === "manual") return "orange";
    return "green";
}

export const cleanText = (value = "") => {
  return String(value)
    .replace(/[\u034f\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\.{3,}$/g, "")
    .trim();
};

export const truncateText = (value = "", maxLength = 80) => {
  const text = cleanText(value);

  if (!text) return "";

  return text.length > maxLength
    ? `${text.slice(0, maxLength).trim()}...`
    : text;
};

export const getButtonText = (permissionsMissing, needsEmail, needsSheets) => {
    if (!permissionsMissing)
      return "All permissions granted - Starting setup...";
    if (needsEmail && needsSheets) return "Grant Gmail & Sheets Permissions";
    if (needsEmail) return "Grant Gmail Permission";
    return "Grant Sheets Permission";
  };
