export default {
    login: {
        path: "/",
        controller: "loginController",
    },
    home: {
        path: "/home",
        controller: "homeController",
    },
    children: {
        path: "/children",
        controller: "childrenController",
    },
    dashboard: {
        path: "/dashboard",
        controller: "dashboardController",
    },
    safezones: {
        path: "/safezones",
        controller: "safezonesController",
    },
    routes: {
        path: "/routes",
        controller: "routesController"
    },
    profile: {
        path: "/profile",
        controller: "profileController"
    },
    childrenDetails: {
        path: "/children/:id",
        controller: "childrenDetailsController",
    },
    currentPath: {
        path: "",
        controller: "",
    },

};