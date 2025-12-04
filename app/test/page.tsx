import Link from 'next/link';

export default function TestPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <img src="/navbar-logo.webp" alt="Logo" className="h-12 w-auto" />
          <h1 className="text-3xl font-bold text-gray-900">QR Scanner Test</h1>
        </div>
        
        <p className="text-gray-600 mb-6">
          Testing the scanner with sample parameters:
        </p>

        <Link
          href="/?userId=123456789&userName=TestUser"
          target="_blank"
          className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors mb-8"
        >
          Open Scanner with Test Data
        </Link>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Instructions:</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Click the link above</li>
            <li>Allow camera permissions when prompted</li>
            <li>Test with a QR code containing attendance token</li>
            <li>Check browser console for any errors</li>
          </ol>
        </div>

        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Note:</h3>
          <p className="text-sm text-gray-700">
            In production, users will access this page through the Telegram bot with their actual user ID and name.
            The scanner will validate QR codes against the backend API at port 8000.
          </p>
        </div>

        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Server Info:</h3>
          <p className="text-sm text-gray-700">
            This is a standalone Next.js app running on port 5500.
            <br />
            API Backend: http://localhost:8000
          </p>
        </div>
      </div>
    </div>
  );
}
