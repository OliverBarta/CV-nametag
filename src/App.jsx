import { useEffect, useRef, useState } from "react";

function App() {
  const videoRef = useRef(null);
  const { noWebcam, setNoWebCam } = useState(true);

  useEffect(() => {
    let stream;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setNoWebCam(false)
      } catch (err) {
        console.error('Error accessing webcam: ', err)
        setNoWebCam(true)
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  if (noWebcam) {
    return (
      <>
        <div>Error, No webcam found</div>
      </>
    )
  }

  return (
    <>
      <video ref={videoRef} autoPlay playsInline />
    </>
  )
}

export default App
