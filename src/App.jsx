import { ThemeProvider } from "./providers/ThemeProvider";
import { TopNTradersProvider } from "./providers/TopNTradersProvider";
import { Home } from "./pages/Home";

function App() {
  return (
    <ThemeProvider>
      <TopNTradersProvider>
        <Home />
      </TopNTradersProvider>
    </ThemeProvider>
  );
}

export default App;
