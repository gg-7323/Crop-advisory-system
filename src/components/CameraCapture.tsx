import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RefreshCw, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    
    const startCamera = async () => {
      setError(null);
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' }, 
          audio: false 
        });
        activeStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        const errorMessage = err instanceof Error ? err.message : String(err);
        if (errorMessage.includes("Permission dismissed") || errorMessage.includes("Permission denied")) {
          setError("Camera permission was dismissed or denied. Please allow camera access in your browser settings and try again.");
        } else {
          setError(`Error accessing camera: ${errorMessage}. Please ensure your device has a camera and you are using a secure connection (HTTPS).`);
        }
      }
    };

    startCamera();
    
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleRetry = async () => {
    setError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error retrying camera access:", err);
      setError(`Error accessing camera: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage.split(',')[1]); // Send only base64 data
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
    >
      <div className="absolute top-4 right-4 z-10">
        <button 
          onClick={onClose}
          className="p-2 bg-white/20 rounded-full hover:bg-white/40 transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>
      </div>

      {error ? (
        <div className="text-white text-center p-6 max-w-md">
          <div className="bg-red-500/20 p-6 rounded-[32px] border border-red-500/30 mb-6">
            <p className="mb-4 text-sm leading-relaxed">{error}</p>
            <p className="text-xs text-stone-400 italic mb-6">
              Tip: If you're in an iframe, try opening the app in a new tab for better hardware access.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={handleRetry}
                className="w-full py-3 bg-white text-black rounded-2xl font-bold hover:bg-stone-200 transition-all"
              >
                Try Again
              </button>
              <button 
                onClick={onClose}
                className="w-full py-3 bg-stone-800 text-white rounded-2xl font-bold hover:bg-stone-700 transition-all"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full max-w-2xl flex flex-col">
          <div className="flex-1 relative overflow-hidden bg-zinc-900 flex items-center justify-center">
            {!capturedImage ? (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
            ) : (
              <img 
                src={capturedImage} 
                alt="Captured" 
                className="w-full h-full object-cover"
              />
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="p-8 bg-black flex items-center justify-center gap-8">
            {!capturedImage ? (
              <button 
                onClick={captureFrame}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform"
              >
                <div className="w-14 h-14 border-2 border-black rounded-full" />
              </button>
            ) : (
              <>
                <button 
                  onClick={handleRetake}
                  className="flex flex-col items-center gap-2 text-white"
                >
                  <div className="p-4 bg-zinc-800 rounded-full">
                    <RefreshCw className="w-6 h-6" />
                  </div>
                  <span className="text-xs">Retake</span>
                </button>
                <button 
                  onClick={handleConfirm}
                  className="flex flex-col items-center gap-2 text-white"
                >
                  <div className="p-4 bg-orange-500 rounded-full">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <span className="text-xs">Analyze</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
