
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';

import DriverPage from './pages/DriverPage';
import PassengerPage from './pages/PassengerPage';
import SetupPage from './pages/SetupPage';

function App() {
  const isNativeApp = Capacitor.isNativePlatform();

  console.log("Native App:", isNativeApp);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={isNativeApp ? "/driver" : "/passenger"}
              replace
            />
          }
        />

        <Route path="/driver" element={<DriverPage />} />

        <Route path="/passenger" element={<PassengerPage />} />

        <Route path="/setup" element={<SetupPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
