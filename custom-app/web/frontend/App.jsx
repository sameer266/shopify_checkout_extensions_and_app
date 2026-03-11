import { BrowserRouter } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Routes from "./Routes";

import { QueryProvider, PolarisProvider, SideBar, TopBar } from "./components";

export default function App() {
  const pages = import.meta.glob("./pages/**/!(*.test.[jt]sx)*.([jt]sx)", { eager: true });
  const { t } = useTranslation();

  return (
    <PolarisProvider>
      <BrowserRouter>
        <QueryProvider>
          <div>

            <TopBar />

          
            <SideBar />

      <div style={{ marginLeft: '220px', padding: '20px' }}>
            <Routes pages={pages} />
          </div>
          </div>
        </QueryProvider>
      </BrowserRouter>
    </PolarisProvider>
  );
}