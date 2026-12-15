import type { FaceLandmarker, FaceLandmarkerResult } from "@mediapipe/tasks-vision";

export async function startWebcamStream(
  faceLandmarker: FaceLandmarker,
  webcam: HTMLVideoElement,
  onResult: (result: FaceLandmarkerResult) => void,
): Promise<void> {
  webcam.srcObject = await navigator.mediaDevices.getUserMedia({
    video: true,
    audio: false,
  });
  await webcam.play();

  let lastVideoTime = -1;
  const renderLoop = () => {
    if (webcam.readyState >= 2 && webcam.currentTime !== lastVideoTime) {
      lastVideoTime = webcam.currentTime;
      onResult(faceLandmarker.detectForVideo(webcam, performance.now()));
    }
    requestAnimationFrame(renderLoop);
  };
  renderLoop();
}