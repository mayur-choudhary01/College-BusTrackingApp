import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import DriverPage from './pages/DriverPage';
import PassengerPage from './pages/PassengerPage';

function App() {
    const isAndroidApp = window.location.protocol === 'capacitor:';
    window.location.pathname.includes('/driver') ||
    window.location.hostname === 'localhost';
alert(window.location.href);
    return (
        <div>
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={
                        <Navigate
                            to={isAndroidApp ? "/driver" : "/passenger"}
                            replace
                        />
                    }
                />

                <Route path="/driver" element={<DriverPage />} />
                <Route path="/passenger" element={<PassengerPage />} />
            </Routes>
        </BrowserRouter>
       
  
</div>
    );
}

export default App;