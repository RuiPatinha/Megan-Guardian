import routes from "./routes.js";

let currentParams = {};

function handlePopstate(event) {
    const route = event.state ?? routes.dashboard;

    currentParams = route.params ?? {};

    setCurrentRoute(route);
    launchController(route.controller);
}

function setAnchorEventListener() {
    const anchors = document.querySelectorAll("nav a, a.brand");

    anchors.forEach(anchor => {
        anchor.addEventListener("click", event => {
            event.preventDefault();
            navigateTo(anchor.pathname);
        });
    });
}

async function launchController(controllerName) {
    try {
        const controllerModule = await import(
            `./controllers/${controllerName}.js`
        );

        await controllerModule.init();
    } catch (error) {
        console.error(
            `Error loading controller ${controllerName}:`,
            error
        );
    }
}

function setCurrentRoute(route) {
    routes.currentPath.path = route.path;
    routes.currentPath.controller = route.controller;
}

function navigateTo(path, firstLoad = false) {
    if (path === routes.currentPath.path) {
        return;
    }

    let route;

    if (path.startsWith("/children/")) {
        const previousPath = routes.currentPath.path;

        let returnTo = null;

        if (firstLoad && history.state?.path === path) {
            returnTo = history.state.returnTo ?? null;
        } else if (previousPath === "/" || previousPath === "/children") {
            returnTo = previousPath;
        }

        route = {
            path,
            controller: routes.childrenLocation.controller,
            params: { id: path.split("/")[2] },
            returnTo
        };
    }

    if (!route) {
        const routeKey = Object.keys(routes).find(
            key => routes[key].path === path
        );

        route = routes[routeKey] ?? routes.dashboard;
    }

    currentParams = route.params ?? {};

    setCurrentRoute(route);

    if (firstLoad) {
        history.replaceState(route, "", route.path);
    } else {
        history.pushState(route, "", route.path);
    }

    launchController(route.controller);
}

function goBackFromChild() {
    const returnTo = history.state?.returnTo;

    if (returnTo === "/" || returnTo === "/children") {
        history.back();
    } else {
        navigateTo("/", true);
    }
}

function getParams() {
    return currentParams;
}

function start() {
    navigateTo(location.pathname, true);

    setAnchorEventListener();

    addEventListener("popstate", handlePopstate);
}

export default {
    start,
    getParams,
    navigateTo,
    goBackFromChild
};
