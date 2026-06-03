import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { I18nProvider } from "@/i18n/i18n";
import { Toaster } from "@/components/ui/sonner";
import Landing from "@/pages/Landing";
import OfflineRegister from "@/pages/OfflineRegister";
import OnlineMock from "@/pages/OnlineMock";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import TestInterface from "@/pages/TestInterface";
import Result from "@/pages/Result";
import Admin from "@/pages/Admin";

function App() {
  return (
    <I18nProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/offline" element={<OfflineRegister />} />
            <Route path="/online" element={<OnlineMock />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/test" element={<TestInterface />} />
            <Route path="/test/:id" element={<TestInterface />} />
            <Route path="/result" element={<Result />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-center" richColors />
      </div>
    </I18nProvider>
  );
}

export default App;
