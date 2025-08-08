export const getStatusText = (status: string) => {
  switch (status) {
    case "late_level_1":
      return "En mora (Nivel 1)";
    case "late_level_2":
      return "En mora (Nivel 2 - Con sanción)";
    case "active":
      return "Activa";
    case "inactive":
      return "Inactiva";
    case "blocked":
      return "Bloqueada";
    default:
      return status;
  }
};
