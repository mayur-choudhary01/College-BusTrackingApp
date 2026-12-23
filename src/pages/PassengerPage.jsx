import { useState, useEffect, useRef } from 'react';
import GpsPractise from '../component/GpsPractise';
import socket from '../socket';
import './passengerPage.css';

function PassengerPage() {
    const [busLocation, setBusLocation] = useState(null);
    const [position, setPosition] = useState(null);
    const [isConnected, setIsConnected] = useState(socket.connected);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [secondsAgo, setSecondsAgo] = useState(0);
    const [isExpanded, setIsExpanded] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [alertEnabled, setAlertEnabled] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [copied, setCopied] = useState(false);

    const alertEnabledRef = useRef(false);
    const hasAlertedRef = useRef(false);
    const toastTimerRef = useRef(null);

    const showToast = (msg) => {
        setToastMessage(msg);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToastMessage(''), 3500);
    };

    useEffect(() => {
        alertEnabledRef.current = alertEnabled;
    }, [alertEnabled]);

    // Backend socket connection — logic bilkul same h
    useEffect(() => {
        const handleConnect = () => {
            console.log("Passenger connected:", socket.id);
            setIsConnected(true);
        };

        const handleDisconnect = () => {
            setIsConnected(false);
        };

        const handleBusLocation = (data) => {
            console.log("Passenger received:", data);
            if (!data) return;

            setPosition([data.latitude, data.longitude]);
            setBusLocation(data);
            setLastUpdated(Date.now());
            setSecondsAgo(0);

            // Smart alert: jab bus pehli baar live ho aur toggle ON ho
            if (alertEnabledRef.current && !hasAlertedRef.current) {
                hasAlertedRef.current = true;
                showToast('Bus tracking live ho gayi h! Taiyar ho jao.');
                if (navigator.vibrate) {
                    navigator.vibrate([250, 120, 250]);
                }
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('RouteMitra • Route 12B', {
                        body: 'Aapki college bus ab live track ho rahi h.'
                    });
                }
            }
        };

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);
        socket.on("bus-location", handleBusLocation);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("bus-location", handleBusLocation);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    // Live "seconds ago" counter
    useEffect(() => {
        if (!lastUpdated) return;
        const timer = setInterval(() => {
            setSecondsAgo(Math.floor((Date.now() - lastUpdated) / 1000));
        }, 1000);
        return () => clearInterval(timer);
    }, [lastUpdated]);

    const handleAlertToggle = async () => {
        const nextValue = !alertEnabled;
        setAlertEnabled(nextValue);

        if (nextValue) {
            hasAlertedRef.current = false;
            if ('Notification' in window && Notification.permission === 'default') {
                try {
                    await Notification.requestPermission();
                } catch {
                    // ignore permission errors on unsupported browsers
                }
            }
            showToast(
                busLocation
                    ? 'Live Alert ON — notification active h.'
                    : 'Alert ON — bus live hote hi notify kar denge!'
            );
        } else {
            showToast('Alert OFF');
        }
    };

    const handleCopyCoords = async () => {
        if (!busLocation) return;
        const coords = `${busLocation.latitude.toFixed(6)}, ${busLocation.longitude.toFixed(6)}`;
        try {
            await navigator.clipboard.writeText(coords);
            setCopied(true);
            showToast('Coordinates copy ho gaye!');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            showToast('Copy failed — browser permission check karo');
        }
    };

    // Status helpers
    const isStale = busLocation && secondsAgo > 30;
    const busStatusText = !busLocation
        ? 'Waiting for Bus'
        : isStale
            ? 'Signal Delayed'
            : 'Bus Active';

    const statusTone = !busLocation
        ? 'waiting'
        : isStale
            ? 'delayed'
            : 'active';

    const getTimeAgoText = () => {
        if (!lastUpdated) return 'Waiting for first GPS signal';
        if (secondsAgo < 5) return 'Updated just now';
        if (secondsAgo < 60) return `Updated ${secondsAgo}s ago`;
        const mins = Math.floor(secondsAgo / 60);
        return `Updated ${mins}m ago`;
    };

    const getSignalQuality = (accuracy) => {
        if (typeof accuracy !== 'number') return { label: '--', tone: 'muted' };
        if (accuracy <= 20) return { label: 'Strong', tone: 'good' };
        if (accuracy <= 50) return { label: 'Good', tone: 'medium' };
        return { label: 'Weak', tone: 'weak' };
    };

    const hasAccuracy = busLocation && typeof busLocation.accuracy === 'number';
    const signal = getSignalQuality(hasAccuracy ? busLocation.accuracy : null);
    const updatedClock = lastUpdated
        ? new Date(lastUpdated).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
        : '--:--:--';

    return (
        <div className="rm-page">
            {/* Header */}
            <header className="rm-header">
                <div className="rm-header-left">
                    <button
                        type="button"
                        className="rm-icon-btn"
                        aria-label="Open menu"
                        onClick={() => setMenuOpen(true)}
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </button>

                    <div className="rm-brand">
                        <div className="rm-logo" aria-hidden="true">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M4 16c0 .88.39 1.67 1 2.22V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4S4 2.5 4 6v10zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12v5z" />
                            </svg>
                        </div>
                        <div className="rm-brand-text">
                            <h1>Route<span>Mitra</span></h1>
                            <p>College Bus Tracking</p>
                        </div>
                    </div>
                </div>

                <div className={`rm-live-pill ${isConnected ? 'connected' : 'offline'}`}>
                    <span className="rm-dot"></span>
                    {busLocation && !isStale ? 'LIVE' : isConnected ? 'READY' : 'OFFLINE'}
                </div>
            </header>

            {/* Toast Notification */}
            {toastMessage && (
                <div className="rm-toast" role="status">
                    {toastMessage}
                </div>
            )}

            {/* Slide-out Menu Drawer */}
            {menuOpen && (
                <div className="rm-drawer-backdrop" onClick={() => setMenuOpen(false)}>
                    <aside className="rm-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="rm-drawer-head">
                            <div className="rm-brand">
                                <div className="rm-logo">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M4 16c0 .88.39 1.67 1 2.22V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4S4 2.5 4 6v10zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12v5z" />
                                    </svg>
                                </div>
                                <div className="rm-brand-text">
                                    <h2>Route<span>Mitra</span></h2>
                                    <p>Student Dashboard</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                className="rm-icon-btn"
                                aria-label="Close menu"
                                onClick={() => setMenuOpen(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="rm-drawer-card">
                            <span className="rm-mini-label">ASSIGNED BUS</span>
                            <h3>Route 12B</h3>
                            <p>Bus ID: 101 • College Transportation</p>
                        </div>

                        <div className="rm-drawer-list">
                            <div className="rm-drawer-row">
                                <span>Server Status</span>
                                <strong className={isConnected ? 'text-green' : 'text-red'}>
                                    {isConnected ? 'Connected' : 'Disconnected'}
                                </strong>
                            </div>
                            <div className="rm-drawer-row">
                                <span>Bus Status</span>
                                <strong>{busStatusText}</strong>
                            </div>
                            <div className="rm-drawer-row">
                                <span>Last Update</span>
                                <strong>{updatedClock}</strong>
                            </div>
                            <div className="rm-drawer-row">
                                <span>GPS Signal</span>
                                <strong>{signal.label}</strong>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="rm-drawer-action"
                            onClick={() => {
                                setIsExpanded(true);
                                setMenuOpen(false);
                            }}
                        >
                            View Full GPS Details
                        </button>

                        <footer className="rm-drawer-footer">
                            <p>RouteMitra • College Bus Tracking System</p>
                            <span>Safe Journey • Smart Tracking</span>
                        </footer>
                    </aside>
                </div>
            )}

            {/* Main Split Layout (Mobile: Map + Bottom Sheet | Desktop: Map + Side Panel) */}
            <main className="rm-main">
                {/* Top 62% Live Map */}
                <section className="rm-map-section">
                    <div className="rm-map-wrapper">
                        <GpsPractise position={position || [22.7196, 75.8577]} />
                    </div>

                    {/* Floating Route Chip on Map */}
                    <div className="rm-map-floating-chip">
                        <span className="rm-chip-bus">🚌</span>
                        <div className="rm-chip-info">
                            <strong>Route 12B</strong>
                            <span>Bus ID: 101</span>
                        </div>
                        <span className={`rm-chip-badge ${statusTone}`}>
                            {busLocation && !isStale ? 'Active' : isStale ? 'Delayed' : 'Waiting'}
                        </span>
                    </div>

                    {/* Soft banner when driver hasn't started yet */}
                    {!busLocation && (
                        <div className="rm-map-waiting-banner">
                            <span className="rm-dot amber"></span>
                            Default Indore map — Driver ke GPS start karne ka wait h...
                        </div>
                    )}
                </section>

                {/* Bottom Sheet / Side Info Panel */}
                <section className={`rm-sheet ${isExpanded ? 'expanded' : ''}`}>
                    {/* Drag handle to expand/collapse on mobile */}
                    <button
                        type="button"
                        className="rm-sheet-handle-btn"
                        onClick={() => setIsExpanded((prev) => !prev)}
                        aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                    >
                        <span className="rm-sheet-handle"></span>
                    </button>

                    <div className="rm-sheet-body">
                        {/* Primary High-Contrast Status Heading */}
                        <div className="rm-status-hero">
                            <div>
                                <p className="rm-eyebrow">STUDENT DASHBOARD • ROUTE 12B</p>
                                <h2 className={`rm-hero-title ${statusTone}`}>
                                    {busStatusText}
                                </h2>
                                <p className="rm-hero-sub">
                                    {getTimeAgoText()}
                                    {hasAccuracy ? ` • ±${busLocation.accuracy.toFixed(1)} m` : ''}
                                </p>
                            </div>

                            <div className={`rm-signal-badge ${signal.tone}`}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <rect x="2" y="16" width="3.5" height="6" rx="1" />
                                    <rect x="7.5" y="12" width="3.5" height="10" rx="1" opacity={hasAccuracy ? 1 : 0.35} />
                                    <rect x="13" y="8" width="3.5" height="14" rx="1" opacity={hasAccuracy && busLocation.accuracy <= 50 ? 1 : 0.35} />
                                    <rect x="18.5" y="3" width="3.5" height="19" rx="1" opacity={hasAccuracy && busLocation.accuracy <= 20 ? 1 : 0.35} />
                                </svg>
                                <span>{hasAccuracy ? signal.label : 'No GPS'}</span>
                            </div>
                        </div>

                        {/* Quick Info Chips */}
                        <div className="rm-meta-row">
                            <div className="rm-meta-chip">
                                <span>BUS ID</span>
                                <strong>101</strong>
                            </div>
                            <div className="rm-meta-chip">
                                <span>LAST SYNC</span>
                                <strong>{updatedClock}</strong>
                            </div>
                            <div className="rm-meta-chip">
                                <span>SOCKET</span>
                                <strong className={isConnected ? 'text-green' : 'text-red'}>
                                    {isConnected ? 'Online' : 'Offline'}
                                </strong>
                            </div>
                        </div>

                        {/* Smart Alert Toggle */}
                        <div className="rm-alert-row">
                            <div className="rm-alert-text">
                                <span className="rm-bell" aria-hidden="true">🔔</span>
                                <div>
                                    <strong>Alert me when bus is live</strong>
                                    <p>Notification + vibration jab GPS start ho</p>
                                </div>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={alertEnabled}
                                aria-label="Toggle live bus alert"
                                className={`rm-switch ${alertEnabled ? 'on' : ''}`}
                                onClick={handleAlertToggle}
                            >
                                <span className="rm-switch-thumb"></span>
                            </button>
                        </div>

                        {/* Expandable GPS Location Details */}
                        <div className="rm-details-section">
                            <button
                                type="button"
                                className="rm-details-toggle"
                                onClick={() => setIsExpanded((prev) => !prev)}
                            >
                                <span>📍 Live GPS Details</span>
                                <span className="rm-toggle-label">
                                    {isExpanded ? 'Hide ▲' : 'Show ▼'}
                                </span>
                            </button>

                            <div className={`rm-details-content ${isExpanded ? 'open' : ''}`}>
                                <div className="rm-coords-grid">
                                    <div className="rm-coord-box">
                                        <span>LATITUDE</span>
                                        <strong>
                                            {busLocation && typeof busLocation.latitude === 'number'
                                                ? busLocation.latitude.toFixed(6)
                                                : '--'}
                                        </strong>
                                    </div>
                                    <div className="rm-coord-box">
                                        <span>LONGITUDE</span>
                                        <strong>
                                            {busLocation && typeof busLocation.longitude === 'number'
                                                ? busLocation.longitude.toFixed(6)
                                                : '--'}
                                        </strong>
                                    </div>
                                </div>

                                <div className="rm-accuracy-row">
                                    <span>GPS Accuracy</span>
                                    <strong>
                                        {hasAccuracy
                                            ? `${busLocation.accuracy.toFixed(1)} m`
                                            : 'Waiting for GPS'}
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    className="rm-copy-btn"
                                    onClick={handleCopyCoords}
                                    disabled={!busLocation}
                                >
                                    {copied ? '✓ Coordinates Copied' : 'Copy Live Coordinates'}
                                </button>
                            </div>
                        </div>

                        {/* Footer */}
                        <footer className="rm-footer">
                            <p>RouteMitra • College Bus Tracking</p>
                            <span>Safe Journey • Smart Tracking</span>
                        </footer>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default PassengerPage;
