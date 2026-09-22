import { useEffect, useRef, useState } from 'react';

export default function LobbyPreview({ router }: { router: { refresh: () => void } }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const startPreview = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (!mounted) {
          s.getTracks().forEach(t => t.stop());
          return;
        }

        setStream(s);
        if (videoRef.current) videoRef.current.srcObject = s;
      } catch {
        setError('Camera or microphone access blocked or unavailable.');
      }
    };

    startPreview();

    return () => {
      mounted = false;
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, []);

  const tryEnable = async () => {
    setError(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch {
      setError('Failed to access camera/microphone. Check browser permissions.');
    }
  };

  return (
    <div className="h-96 flex items-center justify-center">
      <div className="w-full max-w-3xl bg-panel p-4 rounded-md shadow">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 flex items-center justify-center">
            {stream ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-56 object-cover rounded bg-black"
              />
            ) : (
              <div className="w-full h-56 bg-muted/30 rounded flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Camera preview unavailable</p>
              </div>
            )}
          </div>

          <div className="w-full md:w-64 flex flex-col gap-3">
            <h3 className="text-lg font-medium">You&apos;re almost ready</h3>
            <p className="text-sm text-muted-foreground">
              Allow camera and microphone to preview before joining.
            </p>

            {error && <p className="text-sm text-rose-500">{error}</p>}

            <div className="flex gap-2">
              <button onClick={tryEnable} className="btn btn-primary">
                Enable camera & mic
              </button>

              <button onClick={() => router.refresh()} className="btn btn-secondary">
                Refresh
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              If permissions are blocked, open your browser settings and allow them.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
