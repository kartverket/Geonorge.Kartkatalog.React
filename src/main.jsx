// Dependencies
import React from "react";
import { createRoot } from "react-dom/client";
import * as serviceWorker from "@/serviceWorker";
import "react-app-polyfill/ie11";
import { ConsentProvider } from "@/utils/consentContext";

// Components
import App from "@/App.jsx";

// Helpers
import { convertSearchParams, convertPath, getAppPathname, basePath } from "@/helpers/UrlHelpers";
import { configure as configureWebComponents } from "@kartverket/geonorge-web-components";

// Stylesheets
import "@/index.css";
import "@kartverket/geonorge-web-components/index.css";

// Web components default to https://kartkatalog.<env>.geonorge.no without base path
if (basePath) {
    configureWebComponents({ kartkatalogUrl: window.location.origin + basePath });
}

var pathName = getAppPathname();

if (pathName !== "/login-oidc" && window.location.search !== convertSearchParams(window.location.search)) {
    window.location.href = window.location.origin + import.meta.env.BASE_URL + convertSearchParams(window.location.search);
} else if (window.location.pathname !== convertPath(window.location.pathname)) {
    window.location.href = window.location.origin + convertPath(window.location.pathname) + window.location.search;
} else {
    if (window.location.hostname === "localhost") {
        window.sessionStorage.setItem("isLocalKartkatalogEnvironment", "true");
    } else {
        window.sessionStorage.removeItem("isLocalKartkatalogEnvironment");
    }

    const container = document.getElementById("root");
    const root = createRoot(container);

    root.render(
        <ConsentProvider>
            <App />
        </ConsentProvider>
    );

    serviceWorker.unregister();
}
