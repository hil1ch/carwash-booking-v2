import { RouterProvider } from "react-router";
import { routes } from "./routes";
import "./App.css";
import { ConfigProvider } from "antd";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import {
  GeoapifyContext,
} from "@geoapify/react-geocoder-autocomplete";

const queryClient = new QueryClient();
const geoapifyApiKey = import.meta.env.VITE_GEOAPIFY_API_KEY;

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            fontFamily: "Montserrat, sans-serif",
          },
        }}
      >
        <GeoapifyContext apiKey={geoapifyApiKey}>
          <RouterProvider router={routes} />
        </GeoapifyContext>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
