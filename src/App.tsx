import { useEffect, useRef, useState } from "react";
import { FaceLandmarker, type FaceLandmarkerResult, type NormalizedLandmark, FilesetResolver } from "@mediapipe/tasks-vision";
import { startWebcamStream } from "./processing";
import "./App.css";

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const latestResult = useRef<FaceLandmarkerResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nameRef = useRef("Enter name");
  const [points, setPoints] = useState<NormalizedLandmark[]>([]);

  useEffect(() => {
    (async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );
      const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        },
        runningMode: "VIDEO",
        numFaces: 2,
      });
      await startWebcamStream(faceLandmarker, videoRef.current!, (result) => {
        latestResult.current = result

        const canvas = canvasRef.current;
        if (!canvas) {
          console.log("No canvas")
          return
        }
        canvas.height = videoRef.current!.videoHeight;
        canvas.width = videoRef.current!.videoWidth;
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;

        const ctx = canvas.getContext("2d")!;

        if (latestResult.current?.faceLandmarks[0]) {
          const places = latestResult.current?.faceLandmarks[0];

          const leftMarker = 54;
          const rightMarker = 284;

          const heightMarkerTop = 10;
          const heightMarkerBot = 200;

          
          const nametagHeight = Math.abs(places[leftMarker].x - places[rightMarker].x) * canvasWidth / 2;
          let nametagName: string = "";
          if (nameRef.current === "") {
            nametagName = "Enter name";
          } else {
            nametagName = nameRef.current;
          }

          ctx.font = String(nametagHeight)+"px MinecraftFont";
          const textWidth = ctx.measureText(nametagName).width;

          const nametagWidth = textWidth + nametagHeight / 2;

          const posy = (places[heightMarkerTop].y - (places[heightMarkerBot].y - places[heightMarkerTop].y)) * canvasHeight;
          const posx = (places[leftMarker].x + places[rightMarker].x) / 2 * canvasWidth - nametagWidth / 2;
          
          ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
          ctx.fillRect(posx, posy, nametagWidth, nametagHeight);
          ctx.fillStyle = "white";
          ctx.fillText(nametagName, posx - textWidth/2 + nametagWidth/2, posy + nametagHeight / 1.125);
          
          // for (let i: number =0; i<places.length; i ++) {
          //   ctx.fillStyle = "grey";
          //   // ctx.fillRect(places[i].x * canvasWidth, places[i].y * canvasHeight, 50, 50);
          //   ctx.fillStyle = "red";
          //   ctx.fillText(String(i), places[i].x * canvasWidth, places[i].y * canvasHeight)
          // }
        }
      });
    })();
  }, [])

  // useEffect(() => {
  //   const id = setInterval(() => {
  //     setPoints(latestResult.current?.faceLandmarks[0] ?? []);
  //     console.log(latestResult.current?.faceLandmarks[0][0])
  //   }, 200)
  //   return () => clearInterval(id);
  // }, [])

  return (
    <>
      <div>
        <input className="inputClass" defaultValue={nameRef.current} onChange={(e) => {nameRef.current = e.target.value}}/>
        <div className="canvasAndCameraDiv">
          <video className="videoFeed" ref={videoRef} autoPlay playsInline />
          <canvas className="canvasClass" ref={canvasRef}/>
        </div>
        {/* <p>{JSON.stringify(points)}</p> */}
      </div>
    </>
  )
}

export default App
