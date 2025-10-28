import React from 'react';

const FirebaseSetup: React.FC = () => {
    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-8">
            <div className="bg-gray-900 border-2 border-yellow-500 border-glow-yellow p-8 max-w-2xl text-center">
                <h2 className="text-3xl font-bold text-yellow-400 mb-4 uppercase tracking-widest">Firebase Configuration Needed</h2>
                <p className="text-gray-300 mb-6">
                    This app uses Firebase to sync data in real-time. To get started, you need to create a Firebase project and add its configuration to the app.
                </p>
                <ol className="text-left text-gray-400 space-y-3 mb-8">
                    <li>1. Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline hover:text-cyan-300">Firebase Console</a> and create a new project.</li>
                    <li>2. Add a new Web App to your project.</li>
                    <li>3. Find your app's configuration object (it starts with `apiKey: ...`).</li>
                    <li>4. Copy this configuration object.</li>
                    <li>5. Paste it into the <code className="bg-black text-purple-400 p-1">firebaseConfig.ts</code> file in your project, replacing the placeholder values.</li>
                </ol>
                <p className="text-gray-500 text-sm">Once you've added the configuration, this message will disappear.</p>
            </div>
        </div>
    );
};

export default FirebaseSetup;
