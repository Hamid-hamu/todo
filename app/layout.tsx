"use client"; // only needed if you use client hooks inside this layout

import { ReactNode } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

export default function RootLayout({ children }: { children: ReactNode }) {
  const theme = createTheme({
    palette: {
      mode: "light",
    },
  });

  return (
    <html lang="en">
      <head>
        <title>My Todo App</title>
      </head>
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
