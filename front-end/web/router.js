import routes from "./routes.js";

let currentParams = {};


function handlePopstate(event) {
    const state = event.state;
    
    const route = state ?? routes.dashboard; // default to dashboard if no state
    currentParams = route.params ?? {};
    setCurentRoute(route);
    launchController(route.controller);
}     

function setAnchorEventListener() {
    const anchors = document.querySelectorAll("nav a");

    anchors.forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            event.preventDefault();
            navigateTo(anchor.pathname);
        });
    });
}

async function launchController(controllerName) {
    try {
        const controllerModule = await import(`./controllers/${controllerName}.js`);
        controllerModule.init();
    } catch (error) {
        console.error(`Error loading controller ${controllerName}:`, error);
    }
}

function setCurentRoute(route) {
    routes.currentPath.path = route.path;
    routes.currentPath.controller = route.controller;
}

function navigateTo(path, firstLoad = false) {
    if (path === routes.currentPath.path) {
        return;
    }

    let route;

    if (path.startsWith("/children/")) {
        route = {
            path: path,
            controller: routes.childrenLocation.controller,
            params: { id: path.split("/")[2] },
        };
    }
    
    if (!route) {
        const routeKey = Object.keys(routes).find((key) => routes[key].path === path);
        route = routes[routeKey] ?? routes.dashboard;
    }

    currentParams = route.params ?? {};

    setCurentRoute(route);
    
    firstLoad 
    ? history.replaceState(route,"", route.path) 
    : history.pushState(route, "", route.path);

    launchController(route.controller);

}

function getParams() {
    return currentParams;
}

function start() {
    const path = location.pathname;

    navigateTo(path, true);
    setAnchorEventListener();
    addEventListener("popstate", handlePopstate);
}

export default { start, getParams, navigateTo };
    