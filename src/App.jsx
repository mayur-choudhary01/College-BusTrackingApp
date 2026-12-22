import { BrowserRouter, Routes, Route,Navigate } from 'react-router-dom';

import DriverPage from './pages/DriverPage';
import PassengerPage from './pages/PassengerPage';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/passenger" replace />} />
                
                <Route path="/driver" element={<DriverPage />} />
                <Route path="/passenger" element={<PassengerPage />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;