// The backend also serves the site, so the API is on the same address.
// Live Server (port 5500) is the exception. It needs the same host name as the page
// (localhost or 127.0.0.1), or the browser does not send the login cookie.
export const API_BASE_URL = location.port === "5500"
    ? `http://${location.hostname}:8080/api`
    : "/api";
