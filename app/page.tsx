'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';

declare global {
  interface Window {
    Html5Qrcode: any;
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        showAlert: (message: string) => void;
        MainButton: {
          hide: () => void;
        };
      };
    };
  }
}

export default function ScannerPage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const userName = searchParams.get('userName');
  
  const [status, setStatus] = useState({ message: 'Position QR code within the frame', type: 'scanning' });
  const [showRetry, setShowRetry] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const html5QrCodeRef = useRef<any>(null);
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    // Initialize Telegram WebApp
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      tg.MainButton.hide();
    }

    // Load Html5Qrcode library
    if (!scriptLoadedRef.current) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
      script.async = true;
      script.onload = () => {
        scriptLoadedRef.current = true;
        if (userId) {
          startScanner();
        } else {
          setStatus({ message: '❌ Invalid access. Please use the Telegram bot to scan.', type: 'error' });
          setShowRetry(true);
        }
      };
      document.body.appendChild(script);

      return () => {
        if (html5QrCodeRef.current) {
          html5QrCodeRef.current.stop().catch(() => {});
        }
      };
    }
  }, [userId]);

  const startScanner = () => {
    if (!window.Html5Qrcode) return;

    const html5QrCode = new window.Html5Qrcode('video');
    html5QrCodeRef.current = html5QrCode;

    const config = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0
    };

    html5QrCode.start(
      { facingMode: 'environment' },
      config,
      onScanSuccess,
      () => {} // Ignore scan errors
    ).catch((err: Error) => {
      console.error('Scanner start error:', err);
      setStatus({ message: '❌ Camera access denied. Please allow camera permissions.', type: 'error' });
      setShowRetry(true);
    });
  };

  const onScanSuccess = async (decodedText: string) => {
    if (isScanning) return;
    setIsScanning(true);

    // Stop scanner
    if (html5QrCodeRef.current) {
      html5QrCodeRef.current.stop();
    }

    setStatus({ message: '✅ QR Code detected! Validating...', type: 'success' });

    try {
      const deviceHash = await getDeviceHash();
      const qrToken = decodedText;

      let programId = 1;
      let token = qrToken;

      if (qrToken.includes(':')) {
        const parts = qrToken.split(':');
        programId = parseInt(parts[0]);
        token = parts[1];
      }

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      
      const response = await fetch(`${API_URL}/attendance/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: parseInt(userId!),
          programId: programId,
          qrToken: token,
          deviceId: deviceHash
        })
      });

      if (response.ok) {
        const data = await response.json();
        setStatus({
          message: `🎉 Attendance Recorded!\n\nProgram: ${data.program?.name || 'Unknown'}\nTime: ${new Date(data.scanTime).toLocaleString()}\nStatus: ${data.isValid ? '✅ Valid' : '⚠️ Flagged'}`,
          type: 'success'
        });

        if (window.Telegram?.WebApp) {
          window.Telegram.WebApp.showAlert('✅ Attendance recorded successfully!');
          setTimeout(() => {
            if (window.Telegram?.WebApp) {
              window.Telegram.WebApp.close();
            }
          }, 3000);
        }
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to record attendance');
      }
    } catch (error: any) {
      console.error('Attendance error:', error);
      setStatus({ message: `❌ ${error.message || 'Failed to record attendance'}`, type: 'error' });
      setShowRetry(true);
      setIsScanning(false);
    }
  };

  const getDeviceHash = async () => {
    const userAgent = navigator.userAgent;
    const platform = navigator.platform;
    const language = navigator.language;
    const deviceString = `${userId}-${userAgent}-${platform}-${language}`;
    
    const msgBuffer = new TextEncoder().encode(deviceString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hashHex;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center p-5">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b-2 border-gray-200 p-5 text-center">
          <div className="flex items-center justify-center mb-2">
            <img src="/navbar-logo.webp" alt="Logo" className="h-10 w-auto" />
          </div>
          <h1 className="text-2xl font-bold mb-1 flex items-center justify-center gap-2 text-gray-800">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            QR Scanner
          </h1>
          <p className="text-sm text-gray-600">Scan attendance QR code</p>
        </div>

        {/* Scanner Container */}
        <div className="relative w-full aspect-square bg-black overflow-hidden">
          <div id="video" className="w-full h-full" />
          
          {/* Scanner Overlay */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-4 border-green-600 rounded-3xl pointer-events-none"
               style={{ boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)' }}>
            {/* Corners */}
            <div className="absolute -top-1 -left-1 w-8 h-8 border-4 border-green-600 border-r-0 border-b-0 rounded-tl-3xl" />
            <div className="absolute -top-1 -right-1 w-8 h-8 border-4 border-green-600 border-l-0 border-b-0 rounded-tr-3xl" />
            <div className="absolute -bottom-1 -left-1 w-8 h-8 border-4 border-green-600 border-r-0 border-t-0 rounded-bl-3xl" />
            <div className="absolute -bottom-1 -right-1 w-8 h-8 border-4 border-green-600 border-l-0 border-t-0 rounded-br-3xl" />
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          {/* User Info */}
          {userId && userName && (
            <div className="bg-gray-100 p-4 rounded-xl mb-4">
              <p className="text-sm text-gray-600 mb-1">
                <strong className="text-gray-800">Name:</strong> {userName}
              </p>
              <p className="text-sm text-gray-600">
                <strong className="text-gray-800">User ID:</strong> {userId}
              </p>
            </div>
          )}

          {/* Status */}
          <div className={`text-center p-4 rounded-xl mb-4 font-medium whitespace-pre-line ${
            status.type === 'scanning' ? 'bg-blue-50 text-blue-700' :
            status.type === 'success' ? 'bg-green-50 text-green-700' :
            'bg-red-50 text-red-700'
          }`}>
            {status.type === 'scanning' && (
              <span className="inline-block w-5 h-5 border-3 border-gray-300 border-t-green-600 rounded-full animate-spin mr-2" />
            )}
            {status.message}
          </div>

          {/* Retry Button */}
          {showRetry && (
            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
