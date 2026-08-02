import { createBrowserRouter } from "react-router";
import { RootLayout } from "../layouts/RootLayout";
import { ProductList } from "../app/components/ProductList";
import { ProductDetails } from "../app/components/ProductDetails";
import { Permissions } from "../app/components/Permissions";
import { ARModeSelection } from "../app/components/ARModeSelection";
import { ARScanning } from "../app/components/ARScanning";
import { ARPlacement } from "../app/components/ARPlacement";
import { ARViewDirect } from "../app/components/ARViewDirect";
import { Gallery } from "../app/components/Gallery";
import { NotFound } from "../app/components/NotFound";
import { ServerError } from "../app/components/ServerError";
import { CameraUnsupported } from "../app/components/CameraUnsupported";
import { WebXRUnsupported } from "../app/components/WebXRUnsupported";
import { Offline } from "../app/components/Offline";
import { ROUTES } from "../constants/routes";

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    Component: RootLayout,
    children: [
      { index: true, Component: ProductList },
      { path: "product/:id", Component: ProductDetails },
      { path: "permissions", Component: Permissions },
      { path: "ar-mode", Component: ARModeSelection },
      { path: "ar-scanning", Component: ARScanning },
      { path: "ar-placement", Component: ARPlacement },
      { path: "ar-view", Component: ARViewDirect },
      { path: "gallery", Component: Gallery },
      { path: "offline", Component: Offline },
      { path: "camera-unsupported", Component: CameraUnsupported },
      { path: "webxr-unsupported", Component: WebXRUnsupported },
      { path: "500", Component: ServerError },
      { path: "404", Component: NotFound },
      { path: "*", Component: NotFound },
    ],
  },
]);
