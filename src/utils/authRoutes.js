export const getAuthLandingPath = (user) => {
  if (user?.isSuperAdmin || user?.role === "admin") {
    return "/dashboard";
  }

  return "/booking";
};
