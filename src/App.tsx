import { Route, Switch } from "wouter"
import { DarkModeProvider } from "./contexts/DarkModeContext";
import Home from "./screens/Home";

export default function App() {
  return (
    <DarkModeProvider>
      <div className="bg-background">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/interes-mp" component={Home} />
          <Route>404: No such page!</Route>
        </Switch>
      </div>
    </DarkModeProvider>
  );
}