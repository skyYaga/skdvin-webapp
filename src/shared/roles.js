const ROLE_ADMIN = "ROLE_ADMIN";
const ROLE_MODERATOR = "ROLE_MODERATOR";
const ROLE_TANDEMMASTER = "ROLE_TANDEMMASTER";
const ROLE_VIDEOFLYER = "ROLE_VIDEOFLYER";

const hasRole = function (auth, role) {
  // auth.user is a Ref from @auth0/auth0-vue, need to access .value
  const user = auth?.user?.value;
  if (
    user != null &&
    Object.prototype.hasOwnProperty.call(user, "https://skdv.in/roles")
  ) {
    return user["https://skdv.in/roles"].includes(role);
  }
  return false;
};

const isAdmin = function (auth) {
  return this.hasRole(auth, ROLE_ADMIN);
};
const isVideoflyer = function (auth) {
  return this.hasRole(auth, ROLE_VIDEOFLYER);
};
const isTandemmaster = function (auth) {
  return this.hasRole(auth, ROLE_TANDEMMASTER);
};
const isModerator = function (auth) {
  return this.hasRole(auth, ROLE_MODERATOR);
};
const isAdminOrModerator = function (auth) {
  return this.hasRole(auth, ROLE_MODERATOR) || this.hasRole(auth, ROLE_ADMIN);
};

export const roleUtil = {
  hasRole,
  isAdmin,
  isAdminOrModerator,
  isModerator,
  isVideoflyer,
  isTandemmaster,
};
