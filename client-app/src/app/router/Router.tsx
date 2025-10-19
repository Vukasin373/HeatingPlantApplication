import { Navigate, RouteObject, createBrowserRouter } from "react-router-dom";
import App from "../layout/App";
import RequireAuth from "./RequireAuth";
import AboutHeatingPlant from "../../features/about/AboutHeatingPlant";
import TicketsPage from "../../features/tickets/TicketsPage";
import ChatPage from "../../features/chat/ChatPage";


export const routes: RouteObject[] = [
    {
        path: "/",
        element: <App />,
        children: [
            {
                element: <RequireAuth />,
                children: [
                    { path: "/tickets", element: <TicketsPage />} ,
                    { path: "/chat", element: <ChatPage />} 
                ],
            },
             { path: "about", element: <AboutHeatingPlant /> },
            { path: "*", element: <Navigate replace to="/NotFound" /> },
        ],
    },
];

export const router = createBrowserRouter(routes);
