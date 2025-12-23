import React from "react";
import { createBrowserRouter } from "react-router-dom";
import Layout from "./components/Layout";
import ListingsPage from "./pages/ListingsPage";
import OwnerDashboard from "./pages/OwnerDashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <ListingsPage /> },
      { path: "owner", element: <OwnerDashboard /> }
    ]
  }
]);
