import routes from "./routes.js";

function handlePopstate(event) {
    const state = event.state;
    
    const route = state?.route ?? routes.login;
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

    const routeKey = Object.keys(routes).find((key) => routes[key].path === path);

    const route = routes[routeKey] || routes.login;

    setCurentRoute(route);
    
    firstLoad 
    ? history.replaceState(route,"", route.path) 
    : history.pushState(route, "", route.path);

    launchController(route.controller);

}

function start() {
    const path = location.pathname;

    navigateTo(path, true);
    setAnchorEventListener();
    addEventListener("popstate", handlePopstate);
}

export default { start };
    