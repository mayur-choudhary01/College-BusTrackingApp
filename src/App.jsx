import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';

import DriverPage from './pages/DriverPage';
import PassengerPage from './pages/PassengerPage';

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
            </Routes>
        </BrowserRouter>
    );
}

export default App;