import { Route, Switch } from "wouter"
import Home from "./screens/Home";
import { ThemeProvider } from "./components/theme-provider";

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <div className="bg-background">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/interes-mp" component={Home} />
          <Route>404: No such page!</Route>
        </Switch>
      </div>
    </ThemeProvider>
  );
}