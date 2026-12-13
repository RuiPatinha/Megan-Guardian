export default {
    /*login: {
        path: "/",
        controller: "loginController",  //to do after mvp
    },*/
    dashboard: {
        path: "/",
        controller: "dashboardController",
    },
    children: {
        path: "/children",
        controller: "childrenController",
    },
    safezones: {
        path: "/safezones",
        controller: "safezonesController",
    },
    calendar: {
        path: "/calendar",
        controller: "calendarController"
    },
    profile: {
        path: "/profile",
        controller: "profileController"
    },
    about: {
        path: "/about",
        controller: "aboutController"
    },
    settings: {
        path: "/settings",
        controller: "settingsController",
    },
    childrenLocation: {
        path: "/children/:id",
        controller: "childrenLocationController",
    },
    currentPath: {
        path: "",
        controller: "",
    },

};