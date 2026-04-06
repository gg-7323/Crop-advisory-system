import React, { useEffect, useState } from 'react';
import { HardDrive, X, Loader2 } from 'lucide-react';

interface DrivePickerProps {
  onSelect: (base64Image: string, mimeType: string) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

export const DrivePicker: React.FC<DrivePickerProps> = ({ onSelect, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
  const SCOPES = 'https://www.googleapis.com/auth/drive.readonly';

  useEffect(() => {
    if (!CLIENT_ID || !API_KEY) {
      setError("Google API credentials are not configured. Please set VITE_GOOGLE_CLIENT_ID and VITE_GOOGLE_API_KEY in your environment.");
      setLoading(false);
      return;
    }

    const initGapi = () => {
      window.gapi.load('client:picker', async () => {
        await window.gapi.client.load('drive', 'v3');
        setLoading(false);
      });
    };

    if (window.gapi) {
      initGapi();
    } else {
      setError("Google API script failed to load.");
      setLoading(false);
    }
  }, []);

  const handleAuth = () => {
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response: any) => {
        if (response.error !== undefined) {
          setError("Authentication failed.");
          return;
        }
        setAccessToken(response.access_token);
        createPicker(response.access_token);
      },
    });
    tokenClient.requestAccessToken();
  };

  const createPicker = (token: string) => {
    const view = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS)
      .setMimeTypes('image/png,image/jpeg,image/jpg')
      .setMode(window.google.picker.DocsViewMode.GRID);

    const picker = new window.google.picker.PickerBuilder()
      .enableFeature(window.google.picker.Feature.NAV_HIDDEN)
      .enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED)
      .setDeveloperKey(API_KEY)
      .setAppId(CLIENT_ID)
      .setOAuthToken(token)
      .addView(view)
      .setCallback(pickerCallback)
      .build();
    picker.setVisible(true);
  };

  const pickerCallback = async (data: any) => {
    if (data.action === window.google.picker.Action.PICKED) {
      const file = data.docs[0];
      const fileId = file.id;
      const mimeType = file.mimeType;
      
      try {
        setLoading(true);
        const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          onSelect(base64, mimeType);
        };
        reader.readAsDataURL(blob);
      } catch (err) {
        console.error("Error fetching file from Drive:", err);
        setError("Failed to fetch image from Google Drive.");
        setLoading(false);
      }
    } else if (data.action === window.google.picker.Action.CANCEL) {
      onClose();
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
        <HardDrive className="w-8 h-8 text-blue-500" />
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 mb-2">Google Drive</h3>
      <p className="text-gray-500 mb-8 text-sm">
        Connect your Google Drive to analyze plant health from your saved photos.
      </p>

      {loading ? (
        <div className="flex items-center gap-2 text-blue-500 font-medium">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Initializing...</span>
        </div>
      ) : error ? (
        <div className="text-red-500 text-sm bg-red-50 p-4 rounded-lg mb-6">
          {error}
        </div>
      ) : (
        <button 
          onClick={handleAuth}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors"
        >
          Connect Drive
        </button>
      )}
    </div>
  );
};
